import React, { useRef, useEffect, useState } from 'react';
import { useShaderStore } from '../../store/shaderStore';

export default function ParticleField() {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const shaderProgramRef = useRef(null);
  const uniformsRef = useRef({});
  const { parameters, mouseX, mouseY, mousePressed, interactionStrength, enableMouseEffects } = useShaderStore();
  const [gl, setGl] = useState(null);
  const params = parameters['particle-field'] || {};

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
    uniform vec3 particleColor;
    uniform vec3 networkColor;
    uniform vec3 backgroundColor;
    uniform float particleDensity;
    uniform float particleSize;
    uniform float networkStrength;
    uniform float depthFactor;
    uniform float bokehIntensity;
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

    vec2 hash2(vec2 p) {
      return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), 
                           dot(p, vec2(269.5, 183.3)))) * 43758.5453);
    }

    void main() {
      vec2 uv = gl_FragCoord.xy / resolution.xy;
      vec3 color = backgroundColor;
      
      // Create depth effect - particles further back are smaller and dimmer
      float depth = 1.0 - uv.y * depthFactor;
      
      // Mouse interaction
      float mouseInfluence = 1.0;
      if (enableMouseEffects) {
        vec2 mouseUV = (mouse + 1.0) * 0.5;
        float distToMouse = distance(uv, mouseUV);
        mouseInfluence = 1.0 + interactionStrength * exp(-distToMouse * 5.0);
        if (mousePressed > 0.5) {
          mouseInfluence *= 1.3;
        }
      }
      
      // Generate particle field
      vec2 gridSize = vec2(particleDensity * 50.0, particleDensity * 30.0);
      vec2 grid = floor(uv * gridSize);
      vec2 cellUV = fract(uv * gridSize);
      
      // Create particles at grid points with some randomness
      for (int x = -1; x <= 1; x++) {
        for (int y = -1; y <= 1; y++) {
          vec2 offset = vec2(float(x), float(y));
          vec2 cellGrid = grid + offset;
          vec2 randomOffset = hash2(cellGrid) * 0.8 + 0.1;
          
          // Add time-based movement
          randomOffset.x += sin(time * 0.5 + cellGrid.x * 0.1) * 0.1;
          randomOffset.y += cos(time * 0.3 + cellGrid.y * 0.1) * 0.1;
          
          vec2 particlePos = cellUV - offset - randomOffset;
          float particleDist = length(particlePos);
          
          // Create particle depth based on grid position
          float particleDepth = hash(cellGrid) * depth;
          float size = particleSize * particleDepth * mouseInfluence;
          
          // Draw glowing particle
          float particle = smoothstep(size, size * 0.5, particleDist);
          particle *= particleDepth;
          
          color += particleColor * particle;
          
          // Add glow around particles
          float glow = exp(-particleDist * 20.0 / size) * 0.3 * particleDepth;
          color += particleColor * glow;
        }
      }
      
      // Create network connections
      vec2 networkGrid = uv * 15.0;
      vec2 networkCell = floor(networkGrid);
      vec2 networkUV = fract(networkGrid);
      
      // Generate network nodes and connections
      for (int x = 0; x <= 1; x++) {
        for (int y = 0; y <= 1; y++) {
          vec2 nodeOffset = vec2(float(x), float(y));
          vec2 nodeGrid = networkCell + nodeOffset;
          vec2 nodePos = hash2(nodeGrid) * 0.8 + 0.1;
          
          // Add floating motion
          nodePos.x += sin(time * 0.4 + nodeGrid.x * 0.2) * 0.05;
          nodePos.y += cos(time * 0.6 + nodeGrid.y * 0.15) * 0.05;
          
          vec2 toNode = networkUV - nodeOffset - nodePos;
          float nodeDist = length(toNode);
          
          // Create node
          float nodeDepth = 0.5 + hash(nodeGrid) * 0.5;
          float node = smoothstep(0.02, 0.01, nodeDist) * nodeDepth * mouseInfluence;
          color += networkColor * node * networkStrength;
          
          // Create connections to nearby nodes
          for (int cx = -1; cx <= 1; cx++) {
            for (int cy = -1; cy <= 1; cy++) {
              if (cx == 0 && cy == 0) continue;
              
              vec2 connectOffset = vec2(float(cx), float(cy));
              vec2 connectGrid = nodeGrid + connectOffset;
              vec2 connectPos = hash2(connectGrid) * 0.8 + 0.1;
              
              connectPos.x += sin(time * 0.4 + connectGrid.x * 0.2) * 0.05;
              connectPos.y += cos(time * 0.6 + connectGrid.y * 0.15) * 0.05;
              
              // Only draw connection if both nodes are visible
              if (hash(nodeGrid) > 0.7 && hash(connectGrid) > 0.7) {
                vec2 lineStart = nodeOffset + nodePos;
                vec2 lineEnd = nodeOffset + connectOffset + connectPos;
                
                // Distance from point to line segment
                vec2 lineVec = lineEnd - lineStart;
                vec2 toPoint = networkUV - lineStart;
                float lineLength = length(lineVec);
                float projection = clamp(dot(toPoint, lineVec) / (lineLength * lineLength), 0.0, 1.0);
                vec2 closestPoint = lineStart + projection * lineVec;
                float distToLine = length(networkUV - closestPoint);
                
                float connection = smoothstep(0.003, 0.001, distToLine);
                connection *= (1.0 - projection * 0.3); // Fade along line
                connection *= networkStrength * 0.3 * mouseInfluence;
                
                color += networkColor * connection;
              }
            }
          }
        }
      }
      
      // Add bokeh background lights
      vec2 bokehGrid = uv * 8.0;
      vec2 bokehCell = floor(bokehGrid);
      vec2 bokehUV = fract(bokehGrid);
      
      for (int x = -1; x <= 1; x++) {
        for (int y = -1; y <= 1; y++) {
          vec2 bokehOffset = vec2(float(x), float(y));
          vec2 bokehGridPos = bokehCell + bokehOffset;
          
          // Only create bokeh lights occasionally
          if (hash(bokehGridPos) > 0.85) {
            vec2 bokehPos = hash2(bokehGridPos + vec2(1.0, 1.0)) * 0.6 + 0.2;
            vec2 toBokeh = bokehUV - bokehOffset - bokehPos;
            float bokehDist = length(toBokeh);
            
            // Create large, soft bokeh circles
            float bokehSize = 0.3 + hash(bokehGridPos + vec2(2.0, 2.0)) * 0.2;
            float bokeh = exp(-bokehDist * 3.0 / bokehSize) * bokehIntensity;
            
            color += networkColor * bokeh * 0.5;
          }
        }
      }
      
      // Add subtle vignette
      float vignette = 1.0 - length(uv - 0.5) * 0.3;
      color *= vignette;
      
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
      particleColor: context.getUniformLocation(program, 'particleColor'),
      networkColor: context.getUniformLocation(program, 'networkColor'),
      backgroundColor: context.getUniformLocation(program, 'backgroundColor'),
      particleDensity: context.getUniformLocation(program, 'particleDensity'),
      particleSize: context.getUniformLocation(program, 'particleSize'),
      networkStrength: context.getUniformLocation(program, 'networkStrength'),
      depthFactor: context.getUniformLocation(program, 'depthFactor'),
      bokehIntensity: context.getUniformLocation(program, 'bokehIntensity'),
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
      
      const particleColor = hexToVec3(params.particleColor || '#4080ff');
      const networkColor = hexToVec3(params.networkColor || '#8040ff');
      const backgroundColor = hexToVec3(params.backgroundColor || '#0a0a1a');
      
      gl.uniform3f(uniformsRef.current.particleColor, ...particleColor);
      gl.uniform3f(uniformsRef.current.networkColor, ...networkColor);
      gl.uniform3f(uniformsRef.current.backgroundColor, ...backgroundColor);
      gl.uniform1f(uniformsRef.current.particleDensity, params.particleDensity || 1.0);
      gl.uniform1f(uniformsRef.current.particleSize, params.particleSize || 0.015);
      gl.uniform1f(uniformsRef.current.networkStrength, params.networkStrength || 1.0);
      gl.uniform1f(uniformsRef.current.depthFactor, params.depthFactor || 0.7);
      gl.uniform1f(uniformsRef.current.bokehIntensity, params.bokehIntensity || 0.3);
      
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