import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useShaderStore } from '../../store/shaderStore';

const SIERPINSKI_FRAGMENT = `
  uniform float u_time;
  uniform vec2 u_resolution;
  uniform float u_iterations;
  uniform float u_scale;
  uniform float u_rotation;
  uniform vec3 u_color1;
  uniform vec3 u_color2;
  uniform vec3 u_color3;
  
  varying vec2 vUv;
  
  // Rotation matrix
  mat2 rot(float angle) {
    float c = cos(angle);
    float s = sin(angle);
    return mat2(c, -s, s, c);
  }
  
  float sierpinski(vec2 p, float iterations) {
    float result = 0.0;
    vec2 pos = p;
    
    for(float i = 0.0; i < 20.0; i++) {
      if(i >= iterations) break;
      
      // Sierpinski triangle logic
      if(pos.x + pos.y < 0.0) {
        pos = vec2(-pos.x, -pos.y) * 2.0;
      } else if(pos.x - pos.y > 0.0) {
        pos = vec2(2.0 * pos.x - 1.0, 2.0 * pos.y + 1.0);
      } else {
        pos = vec2(-2.0 * pos.x + 1.0, 2.0 * pos.y - 1.0);
      }
      
      result += 1.0;
    }
    
    return result / iterations;
  }
  
  float triangle(vec2 p) {
    // Distance to equilateral triangle
    const float k = sqrt(3.0);
    p.x = abs(p.x) - 1.0;
    p.y = p.y + 1.0 / k;
    if(p.x + k * p.y > 0.0) p = vec2(p.x - k * p.y, -k * p.x - p.y) / 2.0;
    p.x -= clamp(p.x, -2.0, 0.0);
    return -length(p) * sign(p.y);
  }
  
  void main() {
    vec2 uv = (vUv - 0.5) * 2.0;
    vec2 pos = uv * u_scale;
    
    // Apply rotation
    pos = rot(u_rotation + u_time * 0.1) * pos;
    
    // Create multiple scales of the Sierpinski triangle
    float pattern = 0.0;
    float scale = 1.0;
    
    for(float i = 0.0; i < 5.0; i++) {
      vec2 scaledPos = pos * scale;
      
      // Create triangle boundary
      float dist = triangle(scaledPos);
      float mask = smoothstep(0.02, 0.0, abs(dist));
      
      // Apply Sierpinski pattern
      float sierp = sierpinski(scaledPos * 0.5 + 0.5, u_iterations);
      sierp = step(0.5, fract(sierp * 3.0));
      
      pattern += mask * sierp / scale;
      scale *= 3.0;
    }
    
    // Create color gradient based on position and pattern
    float colorIndex = pattern + length(pos) * 0.5 + u_time * 0.2;
    
    vec3 color;
    if(fract(colorIndex) < 0.33) {
      color = u_color1;
    } else if(fract(colorIndex) < 0.66) {
      color = u_color2;
    } else {
      color = u_color3;
    }
    
    // Add some dynamic lighting
    float light = sin(length(pos) * 5.0 - u_time * 2.0) * 0.5 + 0.5;
    color = mix(color * 0.5, color, light);
    
    // Add glow effect
    float glow = 1.0 - smoothstep(0.0, 0.5, pattern);
    color += glow * 0.3;
    
    gl_FragColor = vec4(color, 1.0);
  }
`;

function SierpinskiShader() {
  const meshRef = useRef();
  const { parameters } = useShaderStore();
  const params = parameters['sierpinski'];
  
  // Convert hex colors to RGB
  const hexToRgb = (hex) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? [
      parseInt(result[1], 16) / 255,
      parseInt(result[2], 16) / 255,
      parseInt(result[3], 16) / 255
    ] : [1, 1, 1];
  };
  
  const shaderMaterial = useMemo(() => ({
    vertexShader: `
      attribute vec2 position;
      varying vec2 vUv;
      void main() {
        vUv = position * 0.5 + 0.5;
        gl_Position = vec4(position, 0.0, 1.0);
      }
    `,
    fragmentShader: SIERPINSKI_FRAGMENT,
    uniforms: {
      u_time: { value: 0 },
      u_resolution: { value: [window.innerWidth, window.innerHeight] },
      u_iterations: { value: params.iterations },
      u_scale: { value: params.scale },
      u_rotation: { value: params.rotation * Math.PI / 180 },
      u_color1: { value: hexToRgb(params.colors[0]) },
      u_color2: { value: hexToRgb(params.colors[1]) },
      u_color3: { value: hexToRgb(params.colors[2]) }
    }
  }), [params]);
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.material.uniforms.u_time.value = state.clock.elapsedTime;
      meshRef.current.material.uniforms.u_iterations.value = params.iterations;
      meshRef.current.material.uniforms.u_scale.value = params.scale;
      meshRef.current.material.uniforms.u_rotation.value = params.rotation * Math.PI / 180;
      meshRef.current.material.uniforms.u_color1.value = hexToRgb(params.colors[0]);
      meshRef.current.material.uniforms.u_color2.value = hexToRgb(params.colors[1]);
      meshRef.current.material.uniforms.u_color3.value = hexToRgb(params.colors[2]);
    }
  });
  
  return (
    <mesh ref={meshRef}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial attach="material" {...shaderMaterial} />
    </mesh>
  );
}

export default function Sierpinski() {
  return (
    <Canvas style={{ width: '100vw', height: '100vh' }}>
      <SierpinskiShader />
    </Canvas>
  );
}