import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useShaderStore } from '../store/shaderStore';
import * as THREE from 'three';

// Collection of working shaders
const SHADER_FRAGMENTS = {
  'fraser-spiral': `
    uniform float u_time;
    uniform float u_spiralCount;
    uniform float u_rotationSpeed;
    uniform float u_thickness;
    varying vec2 vUv;
    
    void main() {
      vec2 uv = (vUv - 0.5) * 2.0;
      float radius = length(uv);
      float angle = atan(uv.y, uv.x);
      
      float spiralAngle = angle + u_time * u_rotationSpeed;
      float pattern = 0.0;
      
      for(float i = 0.0; i < 15.0; i++) {
        float ringRadius = (i + 1.0) * 0.15;
        if(abs(radius - ringRadius) < u_thickness) {
          float segmentAngle = spiralAngle + i * 0.5;
          float segments = sin(segmentAngle * u_spiralCount);
          if(segments > 0.0) {
            pattern = 1.0;
            break;
          }
        }
      }
      
      vec3 color = pattern > 0.5 ? vec3(1.0) : vec3(0.0);
      gl_FragColor = vec4(color, 1.0);
    }
  `,
  
  'motion-aftereffect': `
    uniform float u_time;
    uniform float u_rotationSpeed;
    uniform float u_segments;
    varying vec2 vUv;
    
    void main() {
      vec2 uv = (vUv - 0.5) * 2.0;
      float radius = length(uv);
      float angle = atan(uv.y, uv.x);
      
      float spiralAngle = angle + radius * 8.0 + u_time * u_rotationSpeed;
      float pattern = sin(spiralAngle * u_segments);
      
      vec3 color = pattern > 0.0 ? vec3(1.0) : vec3(0.0);
      gl_FragColor = vec4(color, 1.0);
    }
  `,
  
  'moire-pattern': `
    uniform float u_time;
    uniform float u_frequency1;
    uniform float u_frequency2;
    uniform float u_angle1;
    uniform float u_angle2;
    varying vec2 vUv;
    
    void main() {
      vec2 uv = (vUv - 0.5) * 2.0;
      
      float c1 = cos(u_angle1 + u_time * 0.1);
      float s1 = sin(u_angle1 + u_time * 0.1);
      vec2 pos1 = vec2(c1 * uv.x - s1 * uv.y, s1 * uv.x + c1 * uv.y);
      
      float c2 = cos(u_angle2 - u_time * 0.05);
      float s2 = sin(u_angle2 - u_time * 0.05);
      vec2 pos2 = vec2(c2 * uv.x - s2 * uv.y, s2 * uv.x + c2 * uv.y);
      
      float pattern1 = sin(pos1.x * u_frequency1) * sin(pos1.y * u_frequency1);
      float pattern2 = sin(pos2.x * u_frequency2) * sin(pos2.y * u_frequency2);
      
      float interference = pattern1 * pattern2;
      vec3 color = mix(vec3(0.1, 0.1, 0.3), vec3(0.8, 0.4, 1.0), interference * 0.5 + 0.5);
      
      gl_FragColor = vec4(color, 1.0);
    }
  `,
  
  'mandelbrot': `
    uniform float u_time;
    uniform float u_zoom;
    uniform vec2 u_center;
    uniform float u_maxIterations;
    varying vec2 vUv;
    
    int mandelbrot(vec2 c, int maxIter) {
      vec2 z = vec2(0.0);
      for(int i = 0; i < 100; i++) {
        if(i >= maxIter) break;
        if(dot(z, z) > 4.0) return i;
        z = vec2(z.x * z.x - z.y * z.y, 2.0 * z.x * z.y) + c;
      }
      return maxIter;
    }
    
    vec3 getColor(float t) {
      return vec3(
        0.5 + 0.5 * sin(6.28 * t + 0.0),
        0.5 + 0.5 * sin(6.28 * t + 2.0),
        0.5 + 0.5 * sin(6.28 * t + 4.0)
      );
    }
    
    void main() {
      vec2 uv = (vUv - 0.5) * 2.0;
      vec2 c = u_center + uv / u_zoom;
      c += vec2(sin(u_time * 0.1) * 0.01, cos(u_time * 0.15) * 0.01) / u_zoom;
      
      int iterations = mandelbrot(c, int(u_maxIterations));
      
      if(iterations == int(u_maxIterations)) {
        gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
      } else {
        float t = float(iterations) / u_maxIterations;
        vec3 color = getColor(t);
        gl_FragColor = vec4(color, 1.0);
      }
    }
  `,
  
  'julia-set': `
    uniform float u_time;
    uniform vec2 u_c;
    uniform float u_zoom;
    uniform float u_maxIterations;
    varying vec2 vUv;
    
    int julia(vec2 z, vec2 c, int maxIter) {
      for(int i = 0; i < 100; i++) {
        if(i >= maxIter) break;
        if(dot(z, z) > 4.0) return i;
        z = vec2(z.x * z.x - z.y * z.y, 2.0 * z.x * z.y) + c;
      }
      return maxIter;
    }
    
    vec3 getColor(float t) {
      return vec3(
        0.5 + 0.5 * sin(6.28 * t + 1.0),
        0.5 + 0.5 * sin(6.28 * t + 3.0),
        0.5 + 0.5 * sin(6.28 * t + 5.0)
      );
    }
    
    void main() {
      vec2 uv = (vUv - 0.5) * 2.0;
      vec2 z = uv / u_zoom;
      vec2 c = u_c + vec2(sin(u_time * 0.2) * 0.1, cos(u_time * 0.15) * 0.1);
      
      int iterations = julia(z, c, int(u_maxIterations));
      
      if(iterations == int(u_maxIterations)) {
        gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
      } else {
        float t = float(iterations) / u_maxIterations;
        vec3 color = getColor(t);
        gl_FragColor = vec4(color, 1.0);
      }
    }
  `,
  
  'perlin-landscape': `
    uniform float u_time;
    uniform float u_octaves;
    uniform float u_frequency;
    uniform float u_amplitude;
    varying vec2 vUv;
    
    float random(vec2 st) {
      return fract(sin(dot(st.xy, vec2(12.9898,78.233))) * 43758.5453123);
    }
    
    float noise(vec2 st) {
      vec2 i = floor(st);
      vec2 f = fract(st);
      float a = random(i);
      float b = random(i + vec2(1.0, 0.0));
      float c = random(i + vec2(0.0, 1.0));
      float d = random(i + vec2(1.0, 1.0));
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(a, b, u.x) + (c - a)* u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
    }
    
    float fbm(vec2 st) {
      float value = 0.0;
      float amplitude = u_amplitude;
      float frequency = u_frequency;
      for(int i = 0; i < 4; i++) {
        value += amplitude * noise(st * frequency);
        amplitude *= 0.5;
        frequency *= 2.0;
      }
      return value;
    }
    
    vec3 getTerrainColor(float height) {
      vec3 water = vec3(0.1, 0.3, 0.8);
      vec3 sand = vec3(0.9, 0.8, 0.6);
      vec3 grass = vec3(0.2, 0.6, 0.2);
      vec3 snow = vec3(0.9, 0.9, 1.0);
      
      if(height < 0.3) return mix(water, sand, height / 0.3);
      if(height < 0.6) return mix(sand, grass, (height - 0.3) / 0.3);
      return mix(grass, snow, (height - 0.6) / 0.4);
    }
    
    void main() {
      vec2 st = vUv * 5.0 + vec2(u_time * 0.1, u_time * 0.05);
      float height = fbm(st) * 0.5 + 0.5;
      vec3 color = getTerrainColor(height);
      gl_FragColor = vec4(color, 1.0);
    }
  `,
  
  'sierpinski': `
    uniform float u_time;
    uniform float u_iterations;
    uniform float u_scale;
    uniform float u_rotation;
    varying vec2 vUv;
    
    float sierpinski(vec2 p, float iterations) {
      vec2 pos = p;
      float result = 0.0;
      
      for(float i = 0.0; i < 10.0; i++) {
        if(i >= iterations) break;
        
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
    
    void main() {
      vec2 uv = (vUv - 0.5) * 2.0;
      
      float c = cos(u_rotation + u_time * 0.1);
      float s = sin(u_rotation + u_time * 0.1);
      vec2 pos = vec2(c * uv.x - s * uv.y, s * uv.x + c * uv.y) * u_scale;
      
      float pattern = sierpinski(pos * 0.5 + 0.5, u_iterations);
      
      vec3 color1 = vec3(1.0, 0.3, 0.3);
      vec3 color2 = vec3(0.3, 1.0, 0.3);
      vec3 color3 = vec3(0.3, 0.3, 1.0);
      
      float colorIndex = pattern + length(pos) * 0.5 + u_time * 0.2;
      vec3 color;
      
      if(fract(colorIndex) < 0.33) {
        color = color1;
      } else if(fract(colorIndex) < 0.66) {
        color = color2;
      } else {
        color = color3;
      }
      
      gl_FragColor = vec4(color, 1.0);
    }
  `
};

function CustomShader() {
  const meshRef = useRef();
  const { currentShader, parameters } = useShaderStore();
  
  const shaderMaterial = useMemo(() => {
    const fragmentShader = SHADER_FRAGMENTS[currentShader];
    if (!fragmentShader) return null;
    
    const params = parameters[currentShader] || {};
    
    // Create uniforms based on current shader
    const uniforms = {
      u_time: { value: 0 },
      u_resolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) }
    };
    
    // Add shader-specific uniforms
    Object.entries(params).forEach(([key, value]) => {
      if (typeof value === 'number') {
        uniforms[`u_${key}`] = { value };
      } else if (Array.isArray(value) && value.length === 2) {
        uniforms[`u_${key}`] = { value: new THREE.Vector2(value[0], value[1]) };
      }
    });
    
    return new THREE.ShaderMaterial({
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader,
      uniforms
    });
  }, [currentShader, parameters]);
  
  useFrame((state) => {
    if (meshRef.current && meshRef.current.material && meshRef.current.material.uniforms) {
      meshRef.current.material.uniforms.u_time.value = state.clock.elapsedTime;
      
      // Update all parameter uniforms
      const params = parameters[currentShader] || {};
      Object.entries(params).forEach(([key, value]) => {
        const uniformKey = `u_${key}`;
        if (meshRef.current.material.uniforms[uniformKey]) {
          if (typeof value === 'number') {
            meshRef.current.material.uniforms[uniformKey].value = value;
          } else if (Array.isArray(value) && value.length === 2) {
            meshRef.current.material.uniforms[uniformKey].value.set(value[0], value[1]);
          }
        }
      });
    }
  });
  
  if (!shaderMaterial) {
    return (
      <mesh>
        <planeGeometry args={[4, 4]} />
        <meshBasicMaterial color="red" />
      </mesh>
    );
  }
  
  return (
    <mesh ref={meshRef}>
      <planeGeometry args={[4, 4]} />
      <primitive object={shaderMaterial} attach="material" />
    </mesh>
  );
}

export default function CustomShaderCanvas() {
  return (
    <Canvas style={{ width: '100vw', height: '100vh' }} camera={{ position: [0, 0, 2] }}>
      <CustomShader />
    </Canvas>
  );
}