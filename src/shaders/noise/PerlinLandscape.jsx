import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useShaderStore } from '../../store/shaderStore';

const PERLIN_LANDSCAPE_FRAGMENT = `
  uniform float u_time;
  uniform vec2 u_resolution;
  uniform float u_octaves;
  uniform float u_frequency;
  uniform float u_amplitude;
  uniform float u_lacunarity;
  uniform float u_persistence;
  
  varying vec2 vUv;
  
  // Perlin noise implementation
  vec3 permute(vec3 x) { return mod(((x*34.0)+1.0)*x, 289.0); }
  
  float snoise(vec2 v){
    const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
    vec2 i  = floor(v + dot(v, C.yy) );
    vec2 x0 = v -   i + dot(i, C.xx);
    vec2 i1;
    i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod(i, 289.0);
    vec3 p = permute( permute( i.y + vec3(0.0, i1.y, 1.0 )) + i.x + vec3(0.0, i1.x, 1.0 ));
    vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);
    m = m*m ;
    m = m*m ;
    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * ( a0*a0 + h*h );
    vec3 g;
    g.x  = a0.x  * x0.x  + h.x  * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }
  
  float fbm(vec2 p, float octaves, float lacunarity, float persistence) {
    float value = 0.0;
    float amplitude = u_amplitude;
    float frequency = u_frequency;
    
    for(float i = 0.0; i < 8.0; i++) {
      if(i >= octaves) break;
      value += amplitude * snoise(p * frequency);
      amplitude *= persistence;
      frequency *= lacunarity;
    }
    
    return value;
  }
  
  vec3 getTerrainColor(float height, vec2 position) {
    // Color based on height
    vec3 water = vec3(0.1, 0.3, 0.8);
    vec3 sand = vec3(0.9, 0.8, 0.6);
    vec3 grass = vec3(0.2, 0.6, 0.2);
    vec3 rock = vec3(0.5, 0.4, 0.3);
    vec3 snow = vec3(0.9, 0.9, 1.0);
    
    float h = height * 0.5 + 0.5; // Normalize to 0-1
    
    vec3 color;
    if(h < 0.2) {
      color = mix(water, sand, smoothstep(0.1, 0.2, h));
    } else if(h < 0.4) {
      color = mix(sand, grass, smoothstep(0.2, 0.4, h));
    } else if(h < 0.7) {
      color = mix(grass, rock, smoothstep(0.4, 0.7, h));
    } else {
      color = mix(rock, snow, smoothstep(0.7, 1.0, h));
    }
    
    // Add some variation
    float variation = snoise(position * 50.0) * 0.1;
    color += variation;
    
    return color;
  }
  
  void main() {
    vec2 uv = vUv;
    vec2 pos = uv * 5.0; // Scale the landscape
    
    // Add time-based movement
    pos += vec2(u_time * 0.1, u_time * 0.05);
    
    // Generate height using fractal Brownian motion
    float height = fbm(pos, u_octaves, u_lacunarity, u_persistence);
    
    // Create normal for lighting effect
    float eps = 0.01;
    float heightL = fbm(pos + vec2(-eps, 0.0), u_octaves, u_lacunarity, u_persistence);
    float heightR = fbm(pos + vec2(eps, 0.0), u_octaves, u_lacunarity, u_persistence);
    float heightD = fbm(pos + vec2(0.0, -eps), u_octaves, u_lacunarity, u_persistence);
    float heightU = fbm(pos + vec2(0.0, eps), u_octaves, u_lacunarity, u_persistence);
    
    vec3 normal = normalize(vec3(heightL - heightR, heightD - heightU, 0.1));
    
    // Get terrain color
    vec3 color = getTerrainColor(height, pos);
    
    // Apply simple lighting
    vec3 lightDir = normalize(vec3(1.0, 1.0, 0.5));
    float lighting = max(0.2, dot(normal, lightDir));
    color *= lighting;
    
    // Add some atmospheric perspective
    float distance = length(uv - 0.5);
    vec3 fogColor = vec3(0.7, 0.8, 1.0);
    color = mix(color, fogColor, smoothstep(0.3, 0.7, distance));
    
    // Add some dynamic clouds
    float cloudNoise = fbm(pos * 0.5 + vec2(u_time * 0.2, 0.0), 3.0, 2.0, 0.5);
    vec3 cloudColor = vec3(1.0, 1.0, 1.0);
    float cloudMask = smoothstep(0.2, 0.8, cloudNoise);
    color = mix(color, cloudColor, cloudMask * 0.3);
    
    gl_FragColor = vec4(color, 1.0);
  }
`;

function PerlinLandscapeShader() {
  const meshRef = useRef();
  const { parameters } = useShaderStore();
  const params = parameters['perlin-landscape'];
  
  const shaderMaterial = useMemo(() => ({
    vertexShader: `
      attribute vec2 position;
      varying vec2 vUv;
      void main() {
        vUv = position * 0.5 + 0.5;
        gl_Position = vec4(position, 0.0, 1.0);
      }
    `,
    fragmentShader: PERLIN_LANDSCAPE_FRAGMENT,
    uniforms: {
      u_time: { value: 0 },
      u_resolution: { value: [window.innerWidth, window.innerHeight] },
      u_octaves: { value: params.octaves },
      u_frequency: { value: params.frequency },
      u_amplitude: { value: params.amplitude },
      u_lacunarity: { value: params.lacunarity },
      u_persistence: { value: params.persistence }
    }
  }), [params]);
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.material.uniforms.u_time.value = state.clock.elapsedTime;
      meshRef.current.material.uniforms.u_octaves.value = params.octaves;
      meshRef.current.material.uniforms.u_frequency.value = params.frequency;
      meshRef.current.material.uniforms.u_amplitude.value = params.amplitude;
      meshRef.current.material.uniforms.u_lacunarity.value = params.lacunarity;
      meshRef.current.material.uniforms.u_persistence.value = params.persistence;
    }
  });
  
  return (
    <mesh ref={meshRef}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial attach="material" {...shaderMaterial} />
    </mesh>
  );
}

export default function PerlinLandscape() {
  return (
    <Canvas style={{ width: '100vw', height: '100vh' }}>
      <PerlinLandscapeShader />
    </Canvas>
  );
}