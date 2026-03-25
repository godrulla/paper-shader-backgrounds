import React, { useRef, useEffect, useState } from 'react';
import { useShaderStore } from '../../store/shaderStore';

export default function NetworkBlueprint() {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const shaderProgramRef = useRef(null);
  const uniformsRef = useRef({});
  const { parameters, mouseX, mouseY, mousePressed, interactionStrength, enableMouseEffects } = useShaderStore();
  const [gl, setGl] = useState(null);
  const params = parameters['network-blueprint'] || {};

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
    uniform vec3 primaryColor;
    uniform vec3 secondaryColor;
    uniform vec3 accentColor;
    uniform vec3 backgroundColor;
    uniform float complexity;
    uniform float layerCount;
    uniform float dataFlowSpeed;
    uniform float nodeIntensity;
    uniform float connectionDensity;
    uniform vec2 mouse;
    uniform float mousePressed;
    uniform float interactionStrength;
    uniform bool enableMouseEffects;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
    }

    vec2 hash2(vec2 p) {
      return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), 
                           dot(p, vec2(269.5, 183.3)))) * 43758.5453);
    }

    float hash3(vec3 p) {
      return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
                 mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
    }

    // Create a complex grid pattern
    float createGrid(vec2 uv, float scale, float thickness) {
      vec2 grid = abs(fract(uv * scale) - 0.5);
      return smoothstep(thickness, thickness * 0.5, min(grid.x, grid.y));
    }

    // Create hexagonal pattern
    float hexPattern(vec2 uv) {
      vec2 r = vec2(1.0, sqrt(3.0));
      vec2 h = r * 0.5;
      vec2 a = mod(uv, r) - h;
      vec2 b = mod(uv - h, r) - h;
      return min(dot(a, a), dot(b, b));
    }

    // Create 3D-like structures
    float create3DStructure(vec2 uv, float t) {
      vec3 pos = vec3(uv, t * 0.1);
      
      // Create layered cubic structures
      float structure = 0.0;
      for (int i = 0; i < 4; i++) {
        float layer = float(i) * 0.25;
        vec3 layerPos = pos + vec3(layer * 0.3, layer * 0.2, layer);
        
        // Create cubic wireframe
        vec3 cubeUV = fract(layerPos * 3.0) - 0.5;
        vec3 cubeGrid = abs(cubeUV);
        float cube = max(max(cubeGrid.x, cubeGrid.y), cubeGrid.z);
        cube = smoothstep(0.4, 0.35, cube);
        
        // Add to structure with depth-based intensity
        structure += cube * (0.8 - layer * 0.5);
      }
      
      return structure;
    }

    void main() {
      vec2 uv = gl_FragCoord.xy / resolution.xy;
      vec3 color = backgroundColor;
      
      // Mouse interaction
      float mouseInfluence = 1.0;
      vec2 mouseUV = vec2(0.5);
      if (enableMouseEffects) {
        mouseUV = (mouse + 1.0) * 0.5;
        float distToMouse = distance(uv, mouseUV);
        mouseInfluence = 1.0 + interactionStrength * exp(-distToMouse * 4.0);
        if (mousePressed > 0.5) {
          mouseInfluence *= 1.8;
          // Add electromagnetic pulse effect
          float pulse = sin(distToMouse * 15.0 - time * 8.0) * exp(-distToMouse * 3.0);
          mouseInfluence += pulse * interactionStrength * 0.5;
        }
      }
      
      float totalLayers = layerCount;
      
      // Layer 1: Primary grid system
      float primaryGrid = createGrid(uv, 20.0 * complexity, 0.02);
      primaryGrid += createGrid(uv, 40.0 * complexity, 0.01) * 0.5;
      color += primaryColor * primaryGrid * mouseInfluence;
      
      // Layer 2: Secondary diagonal grids
      vec2 rotUV1 = mat2(cos(0.785), -sin(0.785), sin(0.785), cos(0.785)) * uv;
      vec2 rotUV2 = mat2(cos(-0.785), -sin(-0.785), sin(-0.785), cos(-0.785)) * uv;
      float diagonalGrid = createGrid(rotUV1, 15.0 * complexity, 0.015);
      diagonalGrid += createGrid(rotUV2, 15.0 * complexity, 0.015);
      color += secondaryColor * diagonalGrid * 0.6 * mouseInfluence;
      
      // Layer 3: Hexagonal network pattern
      float hexGrid = hexPattern(uv * 30.0 * complexity);
      hexGrid = smoothstep(0.02, 0.01, hexGrid);
      color += secondaryColor * hexGrid * 0.4 * mouseInfluence;
      
      // Layer 4: 3D structural elements
      float structures = create3DStructure(uv, time);
      color += accentColor * structures * 0.7 * mouseInfluence;
      
      // Layer 5: Data flow streams
      vec2 flowUV = uv + vec2(sin(time * dataFlowSpeed), cos(time * dataFlowSpeed * 0.7)) * 0.1;
      float dataFlow = 0.0;
      
      // Create multiple data streams
      for (int i = 0; i < 8; i++) {
        float streamIndex = float(i);
        vec2 streamUV = flowUV + vec2(streamIndex * 0.1, streamIndex * 0.05);
        
        // Create flowing lines
        float stream = abs(sin(streamUV.x * 10.0 + time * dataFlowSpeed + streamIndex));
        stream *= abs(sin(streamUV.y * 15.0 + time * dataFlowSpeed * 0.8 + streamIndex * 0.5));
        stream = smoothstep(0.9, 0.95, stream);
        
        // Add noise for organic feel
        stream *= (0.5 + 0.5 * noise(streamUV * 20.0 + time));
        
        dataFlow += stream;
      }
      
      color += accentColor * dataFlow * 0.3 * mouseInfluence;
      
      // Layer 6: Network nodes
      vec2 nodeGrid = uv * 25.0 * complexity;
      vec2 nodeCell = floor(nodeGrid);
      vec2 nodeCellUV = fract(nodeGrid);
      
      for (int x = -1; x <= 1; x++) {
        for (int y = -1; y <= 1; y++) {
          vec2 offset = vec2(float(x), float(y));
          vec2 nodePos = hash2(nodeCell + offset) * 0.8 + 0.1;
          
          // Animate nodes
          nodePos += vec2(sin(time * 0.5 + dot(nodeCell + offset, vec2(1.0))), 
                          cos(time * 0.3 + dot(nodeCell + offset, vec2(2.0)))) * 0.05;
          
          float nodeDistance = length(nodeCellUV - offset - nodePos);
          
          // Create node
          float node = smoothstep(0.03, 0.01, nodeDistance);
          
          // Create node glow
          float nodeGlow = exp(-nodeDistance * 15.0) * 0.1;
          
          // Only show nodes occasionally for complexity
          float nodeVisibility = step(0.7, hash(nodeCell + offset));
          
          color += primaryColor * (node + nodeGlow) * nodeIntensity * nodeVisibility * mouseInfluence;
        }
      }
      
      // Layer 7: Inter-node connections
      vec2 connectionGrid = uv * 12.0 * complexity;
      vec2 connectionCell = floor(connectionGrid);
      vec2 connectionUV = fract(connectionGrid);
      
      // Create connections between nearby nodes
      for (int x = 0; x <= 1; x++) {
        for (int y = 0; y <= 1; y++) {
          vec2 startOffset = vec2(float(x), float(y));
          vec2 startPos = hash2(connectionCell + startOffset) * 0.8 + 0.1;
          
          // Connect to adjacent cells
          for (int cx = -1; cx <= 1; cx++) {
            for (int cy = -1; cy <= 1; cy++) {
              if (cx == 0 && cy == 0) continue;
              
              vec2 endOffset = startOffset + vec2(float(cx), float(cy));
              vec2 endPos = hash2(connectionCell + endOffset) * 0.8 + 0.1;
              
              // Only create connection if both nodes should exist
              float startExists = step(0.8, hash(connectionCell + startOffset));
              float endExists = step(0.8, hash(connectionCell + endOffset));
              
              if (startExists > 0.5 && endExists > 0.5) {
                vec2 lineStart = startOffset + startPos;
                vec2 lineEnd = endOffset + endPos;
                
                // Distance from point to line
                vec2 lineVec = lineEnd - lineStart;
                vec2 toPoint = connectionUV - lineStart;
                float lineLength = length(lineVec);
                float projection = clamp(dot(toPoint, lineVec) / (lineLength * lineLength), 0.0, 1.0);
                vec2 closestPoint = lineStart + projection * lineVec;
                float distToLine = length(connectionUV - closestPoint);
                
                // Create connection line
                float connection = smoothstep(0.008, 0.003, distToLine);
                connection *= (1.0 - projection * 0.2); // Fade along line
                
                // Add data pulse along connection
                float pulse = sin(projection * 20.0 - time * dataFlowSpeed * 3.0);
                pulse = smoothstep(0.8, 0.9, pulse);
                connection += pulse * 0.5;
                
                color += secondaryColor * connection * connectionDensity * 0.4 * mouseInfluence;
              }
            }
          }
        }
      }
      
      // Add depth and atmosphere
      float depth = 1.0 - length(uv - 0.5) * 0.5;
      color *= depth;
      
      // Add subtle scan lines for tech aesthetic
      float scanlines = sin(uv.y * resolution.y * 1.5) * 0.03 + 0.97;
      color *= scanlines;
      
      // Enhance contrast and add slight blue tint
      color = pow(color, vec3(1.1));
      color += primaryColor * 0.05;
      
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
      primaryColor: context.getUniformLocation(program, 'primaryColor'),
      secondaryColor: context.getUniformLocation(program, 'secondaryColor'),
      accentColor: context.getUniformLocation(program, 'accentColor'),
      backgroundColor: context.getUniformLocation(program, 'backgroundColor'),
      complexity: context.getUniformLocation(program, 'complexity'),
      layerCount: context.getUniformLocation(program, 'layerCount'),
      dataFlowSpeed: context.getUniformLocation(program, 'dataFlowSpeed'),
      nodeIntensity: context.getUniformLocation(program, 'nodeIntensity'),
      connectionDensity: context.getUniformLocation(program, 'connectionDensity'),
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
      
      const primaryColor = hexToVec3(params.primaryColor || '#00ffff');
      const secondaryColor = hexToVec3(params.secondaryColor || '#40a0ff');
      const accentColor = hexToVec3(params.accentColor || '#80c0ff');
      const backgroundColor = hexToVec3(params.backgroundColor || '#000010');
      
      gl.uniform3f(uniformsRef.current.primaryColor, ...primaryColor);
      gl.uniform3f(uniformsRef.current.secondaryColor, ...secondaryColor);
      gl.uniform3f(uniformsRef.current.accentColor, ...accentColor);
      gl.uniform3f(uniformsRef.current.backgroundColor, ...backgroundColor);
      gl.uniform1f(uniformsRef.current.complexity, params.complexity || 1.0);
      gl.uniform1f(uniformsRef.current.layerCount, params.layerCount || 7.0);
      gl.uniform1f(uniformsRef.current.dataFlowSpeed, params.dataFlowSpeed || 1.5);
      gl.uniform1f(uniformsRef.current.nodeIntensity, params.nodeIntensity || 1.0);
      gl.uniform1f(uniformsRef.current.connectionDensity, params.connectionDensity || 1.0);
      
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