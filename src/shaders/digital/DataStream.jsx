import React, { useRef, useEffect, useState } from 'react';
import { useShaderStore } from '../../store/shaderStore';

export default function DataStream() {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const shaderProgramRef = useRef(null);
  const uniformsRef = useRef({});
  const { parameters, mouseX, mouseY, mousePressed, interactionStrength, enableMouseEffects } = useShaderStore();
  const [gl, setGl] = useState(null);
  const params = parameters['data-stream'] || {};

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
    uniform vec3 digitColor;
    uniform vec3 gridColor;
    uniform vec3 backgroundColor;
    uniform float perspectiveStrength;
    uniform float digitDensity;
    uniform float streamSpeed;
    uniform float glowIntensity;
    uniform float digitSize;
    uniform vec2 mouse;
    uniform float mousePressed;
    uniform float interactionStrength;
    uniform bool enableMouseEffects;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
    }

    float hash3(vec3 p) {
      return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453);
    }

    // Generate pseudo-random digit (0-9)
    float getDigit(vec2 p, float t) {
      float h = hash(p + vec2(t * 0.1, 0.0));
      return floor(h * 10.0);
    }

    // Simple 7-segment display rendering
    float renderDigit(vec2 uv, float digit) {
      uv = uv * 2.0 - 1.0; // Center UV
      
      // Define 7-segment patterns for digits 0-9
      bool segments[70]; // 7 segments * 10 digits
      
      // Digit 0
      segments[0] = true; segments[1] = true; segments[2] = true;
      segments[3] = false; segments[4] = true; segments[5] = true; segments[6] = true;
      
      // Digit 1
      segments[7] = false; segments[8] = false; segments[9] = true;
      segments[10] = false; segments[11] = false; segments[12] = true; segments[13] = false;
      
      // Digit 2
      segments[14] = true; segments[15] = false; segments[16] = true;
      segments[17] = true; segments[18] = true; segments[19] = false; segments[20] = true;
      
      // Continue for other digits...
      // For simplicity, we'll use a mathematical approach
      
      float intensity = 0.0;
      
      // Top horizontal
      if (abs(uv.y - 0.5) < 0.1 && abs(uv.x) < 0.4) {
        intensity = max(intensity, 0.8);
      }
      
      // Middle horizontal
      if (abs(uv.y) < 0.1 && abs(uv.x) < 0.4) {
        intensity = max(intensity, 0.6);
      }
      
      // Bottom horizontal
      if (abs(uv.y + 0.5) < 0.1 && abs(uv.x) < 0.4) {
        intensity = max(intensity, 0.8);
      }
      
      // Vertical segments
      if (abs(uv.x - 0.3) < 0.1 && uv.y > -0.1 && uv.y < 0.6) {
        intensity = max(intensity, 0.7);
      }
      
      if (abs(uv.x + 0.3) < 0.1 && uv.y > -0.1 && uv.y < 0.6) {
        intensity = max(intensity, 0.7);
      }
      
      if (abs(uv.x - 0.3) < 0.1 && uv.y > -0.6 && uv.y < 0.1) {
        intensity = max(intensity, 0.7);
      }
      
      if (abs(uv.x + 0.3) < 0.1 && uv.y > -0.6 && uv.y < 0.1) {
        intensity = max(intensity, 0.7);
      }
      
      // Vary intensity based on digit
      intensity *= (0.7 + 0.3 * sin(digit * 0.7));
      
      return intensity;
    }

    void main() {
      vec2 uv = gl_FragCoord.xy / resolution.xy;
      vec3 color = backgroundColor;
      
      // Create perspective effect
      float perspective = perspectiveStrength * (1.0 - uv.y);
      vec2 perspUV = uv;
      perspUV.x = (perspUV.x - 0.5) * (1.0 + perspective) + 0.5;
      
      // Mouse interaction
      float mouseInfluence = 1.0;
      if (enableMouseEffects) {
        vec2 mouseUV = (mouse + 1.0) * 0.5;
        float distToMouse = distance(uv, mouseUV);
        mouseInfluence = 1.0 + interactionStrength * exp(-distToMouse * 3.0);
        if (mousePressed > 0.5) {
          mouseInfluence *= 1.5;
          // Add ripple effect
          float ripple = sin(distToMouse * 20.0 - time * 8.0) * 0.1;
          perspUV.x += ripple * interactionStrength;
        }
      }
      
      // Create grid
      vec2 gridSize = vec2(digitDensity * 40.0, digitDensity * 25.0);
      vec2 grid = floor(perspUV * gridSize);
      vec2 cellUV = fract(perspUV * gridSize);
      
      // Add flowing effect
      float flow = time * streamSpeed;
      grid.y += flow;
      
      // Render digits
      float digit = getDigit(grid, time * streamSpeed * 0.5);
      float digitIntensity = renderDigit(cellUV, digit);
      
      // Add depth-based fading
      float depth = 1.0 - (1.0 - uv.y) * 0.7;
      digitIntensity *= depth;
      
      // Apply mouse influence
      digitIntensity *= mouseInfluence;
      
      // Add digit glow
      vec3 digitGlow = digitColor * digitIntensity * glowIntensity;
      color += digitGlow;
      
      // Create grid lines
      vec2 gridLines = abs(fract(perspUV * gridSize * 0.5) - 0.5);
      float gridMask = smoothstep(0.05, 0.02, min(gridLines.x, gridLines.y));
      gridMask *= depth * 0.3;
      
      vec3 gridGlow = gridColor * gridMask;
      color += gridGlow;
      
      // Add perspective grid floor/ceiling
      float floorGrid = smoothstep(0.98, 1.0, uv.y);
      float ceilingGrid = smoothstep(0.02, 0.0, uv.y);
      
      vec2 floorUV = vec2(perspUV.x, (uv.y - 0.98) * 50.0);
      vec2 ceilingUV = vec2(perspUV.x, (0.02 - uv.y) * 50.0);
      
      // Floor digits
      if (floorGrid > 0.0) {
        vec2 floorGridPos = floor(floorUV * vec2(20.0, 5.0));
        vec2 floorCellUV = fract(floorUV * vec2(20.0, 5.0));
        float floorDigit = getDigit(floorGridPos, time * streamSpeed * 2.0);
        float floorDigitIntensity = renderDigit(floorCellUV, floorDigit);
        color += digitColor * floorDigitIntensity * floorGrid * 0.5 * mouseInfluence;
      }
      
      // Ceiling digits
      if (ceilingGrid > 0.0) {
        vec2 ceilingGridPos = floor(ceilingUV * vec2(20.0, 5.0));
        vec2 ceilingCellUV = fract(ceilingUV * vec2(20.0, 5.0));
        float ceilingDigit = getDigit(ceilingGridPos, time * streamSpeed * 1.5);
        float ceilingDigitIntensity = renderDigit(ceilingCellUV, ceilingDigit);
        color += digitColor * ceilingDigitIntensity * ceilingGrid * 0.3 * mouseInfluence;
      }
      
      // Add atmospheric effects
      float atmosphere = exp(-length(uv - 0.5) * 2.0) * 0.1;
      color += digitColor * atmosphere;
      
      // Add scanlines for retro effect
      float scanline = sin(uv.y * resolution.y * 2.0) * 0.05 + 0.95;
      color *= scanline;
      
      // Enhance contrast
      color = pow(color, vec3(1.2));
      
      gl_FragColor = vec4(color, 1.0);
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
      digitColor: context.getUniformLocation(program, 'digitColor'),
      gridColor: context.getUniformLocation(program, 'gridColor'),
      backgroundColor: context.getUniformLocation(program, 'backgroundColor'),
      perspectiveStrength: context.getUniformLocation(program, 'perspectiveStrength'),
      digitDensity: context.getUniformLocation(program, 'digitDensity'),
      streamSpeed: context.getUniformLocation(program, 'streamSpeed'),
      glowIntensity: context.getUniformLocation(program, 'glowIntensity'),
      digitSize: context.getUniformLocation(program, 'digitSize'),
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
      
      const digitColor = hexToVec3(params.digitColor || '#00ffff');
      const gridColor = hexToVec3(params.gridColor || '#0080ff');
      const backgroundColor = hexToVec3(params.backgroundColor || '#000020');
      
      gl.uniform3f(uniformsRef.current.digitColor, ...digitColor);
      gl.uniform3f(uniformsRef.current.gridColor, ...gridColor);
      gl.uniform3f(uniformsRef.current.backgroundColor, ...backgroundColor);
      gl.uniform1f(uniformsRef.current.perspectiveStrength, params.perspectiveStrength || 0.8);
      gl.uniform1f(uniformsRef.current.digitDensity, params.digitDensity || 1.0);
      gl.uniform1f(uniformsRef.current.streamSpeed, params.streamSpeed || 2.0);
      gl.uniform1f(uniformsRef.current.glowIntensity, params.glowIntensity || 1.5);
      gl.uniform1f(uniformsRef.current.digitSize, params.digitSize || 1.0);
      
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