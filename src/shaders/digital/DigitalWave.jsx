import React, { useRef, useEffect, useState } from 'react';
import { useShaderStore } from '../../store/shaderStore';

export default function DigitalWave() {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const shaderProgramRef = useRef(null);
  const uniformsRef = useRef({});
  const { parameters, mouseX, mouseY, mousePressed, interactionStrength, enableMouseEffects } = useShaderStore();
  const [gl, setGl] = useState(null);
  const params = parameters['digital-wave'] || {};

  const vertexShaderSource = `
    attribute vec2 position;
    void main() {
      gl_Position = vec4(position, 0.0, 1.0);
    }
  `;

  const fragmentShaderSource = `
    precision mediump float;
    uniform vec2 resolution;
    uniform float time;
    uniform vec3 meshColor;
    uniform vec3 waveColor;
    uniform vec3 backgroundColor;
    uniform float meshDensity;
    uniform float waveIntensity;
    uniform float waveSpeed;
    uniform float glowStrength;
    uniform vec2 mouse;
    uniform float mousePressed;
    uniform float interactionStrength;
    uniform bool enableMouseEffects;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
                 mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
    }

    void main() {
      vec2 uv = gl_FragCoord.xy / resolution.xy;
      vec2 grid = uv * meshDensity;
      
      // Create mesh grid
      vec2 gridLines = abs(fract(grid) - 0.5);
      float meshMask = smoothstep(0.02, 0.01, min(gridLines.x, gridLines.y));
      
      // Create flowing wave
      float wave = sin(uv.x * 8.0 - time * waveSpeed) * 0.5 + 0.5;
      wave *= sin(uv.y * 6.0 + time * waveSpeed * 0.7) * 0.5 + 0.5;
      
      // Add noise for particle effect
      float particleNoise = noise(uv * 50.0 + time * 2.0);
      wave = mix(wave, wave * particleNoise, 0.3);
      
      // Mouse interaction
      float mouseInfluence = 1.0;
      if (enableMouseEffects) {
        float distToMouse = distance(uv, (mouse + 1.0) * 0.5);
        mouseInfluence = 1.0 + interactionStrength * exp(-distToMouse * 8.0);
        if (mousePressed > 0.5) {
          mouseInfluence *= 1.5;
        }
      }
      
      wave *= mouseInfluence;
      
      // Combine mesh and wave
      vec3 meshGlow = meshColor * meshMask * glowStrength;
      vec3 waveGlow = waveColor * wave * waveIntensity;
      
      // Add glow effect
      float meshGlowRadius = 0.05;
      float meshGlowFalloff = smoothstep(meshGlowRadius, 0.0, min(gridLines.x, gridLines.y));
      meshGlow += meshColor * meshGlowFalloff * 0.3;
      
      vec3 finalColor = backgroundColor + meshGlow + waveGlow;
      
      // Add some depth with subtle vignette
      float vignette = 1.0 - length(uv - 0.5) * 0.5;
      finalColor *= vignette;
      
      gl_FragColor = vec4(finalColor, 1.0);
    }
  `;

  const hexToVec3 = (hex) => {
    const r = parseInt(hex.slice(1, 3), 16) / 255;
    const g = parseInt(hex.slice(3, 5), 16) / 255;
    const b = parseInt(hex.slice(5, 7), 16) / 255;
    return [r, g, b];
  };

  const createShader = (gl, type, source) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error('Shader compile error:', gl.getShaderInfoLog(shader));
      gl.deleteShader(shader);
      return null;
    }
    
    return shader;
  };

  const createShaderProgram = (gl) => {
    const vertexShader = createShader(gl, gl.VERTEX_SHADER, vertexShaderSource);
    const fragmentShader = createShader(gl, gl.FRAGMENT_SHADER, fragmentShaderSource);
    
    if (!vertexShader || !fragmentShader) return null;
    
    const program = gl.createProgram();
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error('Program link error:', gl.getProgramInfoLog(program));
      return null;
    }
    
    return program;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    if (!context) {
      console.error('WebGL not supported');
      return;
    }

    setGl(context);
    const program = createShaderProgram(context);
    if (!program) return;

    shaderProgramRef.current = program;

    // Set up vertices for full-screen quad
    const vertices = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]);
    const buffer = context.createBuffer();
    context.bindBuffer(context.ARRAY_BUFFER, buffer);
    context.bufferData(context.ARRAY_BUFFER, vertices, context.STATIC_DRAW);

    const positionLocation = context.getAttribLocation(program, 'position');
    context.enableVertexAttribArray(positionLocation);
    context.vertexAttribPointer(positionLocation, 2, context.FLOAT, false, 0, 0);

    // Get uniform locations
    uniformsRef.current = {
      resolution: context.getUniformLocation(program, 'resolution'),
      time: context.getUniformLocation(program, 'time'),
      meshColor: context.getUniformLocation(program, 'meshColor'),
      waveColor: context.getUniformLocation(program, 'waveColor'),
      backgroundColor: context.getUniformLocation(program, 'backgroundColor'),
      meshDensity: context.getUniformLocation(program, 'meshDensity'),
      waveIntensity: context.getUniformLocation(program, 'waveIntensity'),
      waveSpeed: context.getUniformLocation(program, 'waveSpeed'),
      glowStrength: context.getUniformLocation(program, 'glowStrength'),
      mouse: context.getUniformLocation(program, 'mouse'),
      mousePressed: context.getUniformLocation(program, 'mousePressed'),
      interactionStrength: context.getUniformLocation(program, 'interactionStrength'),
      enableMouseEffects: context.getUniformLocation(program, 'enableMouseEffects')
    };

    context.useProgram(program);
    context.viewport(0, 0, canvas.width, canvas.height);
  }, []);

  useEffect(() => {
    if (!gl || !shaderProgramRef.current) return;

    const animate = (timestamp) => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(shaderProgramRef.current);

      // Set uniforms
      gl.uniform2f(uniformsRef.current.resolution, canvas.width, canvas.height);
      gl.uniform1f(uniformsRef.current.time, timestamp * 0.001);
      
      const meshColor = hexToVec3(params.meshColor || '#4ecdc4');
      const waveColor = hexToVec3(params.waveColor || '#ff6b6b');
      const backgroundColor = hexToVec3(params.backgroundColor || '#1a2b4d');
      
      gl.uniform3f(uniformsRef.current.meshColor, ...meshColor);
      gl.uniform3f(uniformsRef.current.waveColor, ...waveColor);
      gl.uniform3f(uniformsRef.current.backgroundColor, ...backgroundColor);
      gl.uniform1f(uniformsRef.current.meshDensity, params.meshDensity || 20.0);
      gl.uniform1f(uniformsRef.current.waveIntensity, params.waveIntensity || 0.8);
      gl.uniform1f(uniformsRef.current.waveSpeed, params.waveSpeed || 2.0);
      gl.uniform1f(uniformsRef.current.glowStrength, params.glowStrength || 1.5);
      
      gl.uniform2f(uniformsRef.current.mouse, mouseX, mouseY);
      gl.uniform1f(uniformsRef.current.mousePressed, mousePressed ? 1.0 : 0.0);
      gl.uniform1f(uniformsRef.current.interactionStrength, interactionStrength);
      gl.uniform1i(uniformsRef.current.enableMouseEffects, enableMouseEffects ? 1 : 0);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      
      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [gl, params, mouseX, mouseY, mousePressed, interactionStrength, enableMouseEffects]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        width: '100%',
        height: '100%',
        display: 'block'
      }}
    />
  );
}