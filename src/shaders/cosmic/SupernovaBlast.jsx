import React, { useRef, useMemo } from 'react';
import { useFrame, extend } from '@react-three/fiber';
import { shaderMaterial } from '@react-three/drei';
import * as THREE from 'three';

const SupernovaBlastMaterial = shaderMaterial(
  {
    time: 0,
    colors: [],
    colorBack: new THREE.Color('#000000'),
    colorShockwave: new THREE.Color('#4080ff'),
    intensity: 1.5,
    expansion: 0.7,
    shockwaveWidth: 0.2,
    particleDensity: 0.8,
    energyPulse: 1.0,
    heat: 1.2,
    scale: 1,
    speed: 0.5,
    radius: 0.4,
    resolution: new THREE.Vector2(1920, 1080)
  },
  // Vertex shader
  `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  // Fragment shader
  `
    uniform float time;
    uniform vec3 colors[5];
    uniform vec3 colorBack;
    uniform vec3 colorShockwave;
    uniform float intensity;
    uniform float expansion;
    uniform float shockwaveWidth;
    uniform float particleDensity;
    uniform float energyPulse;
    uniform float heat;
    uniform float scale;
    uniform float speed;
    uniform float radius;
    uniform vec2 resolution;
    
    varying vec2 vUv;
    
    #define PI 3.14159265359
    
    // Hash function for random numbers
    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
    }
    
    // Noise function
    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
        u.y
      );
    }
    
    // Fractal noise
    float fbm(vec2 p) {
      float value = 0.0;
      float amplitude = 0.5;
      for (int i = 0; i < 4; i++) {
        value += amplitude * noise(p);
        p *= 2.0;
        amplitude *= 0.5;
      }
      return value;
    }
    
    void main() {
      vec2 uv = vUv;
      vec2 center = vec2(0.5, 0.5);
      vec2 pos = (uv - center) * 2.0 * scale;
      
      float r = length(pos);
      float theta = atan(pos.y, pos.x);
      
      // Time-based expansion
      float expansionTime = time * speed * expansion;
      float pulseTime = time * speed * energyPulse;
      
      // Core explosion
      float coreRadius = radius * (1.0 + expansionTime * 0.5);
      float core = exp(-r * r / (coreRadius * coreRadius)) * intensity;
      
      // Energy pulse
      float pulse = sin(pulseTime * 2.0) * 0.5 + 0.5;
      core *= (1.0 + pulse * 0.5);
      
      // Shockwave
      float shockRadius = radius * (1.0 + expansionTime);
      float shockDist = abs(r - shockRadius);
      float shockwave = exp(-shockDist / shockwaveWidth) * intensity * 0.7;
      
      // Particle debris
      vec2 particlePos = pos * 20.0;
      float particles = 0.0;
      
      for (int i = 0; i < 5; i++) {
        float angle = float(i) * PI * 0.4 + expansionTime;
        vec2 particleOffset = vec2(cos(angle), sin(angle)) * expansionTime * 2.0;
        float particleNoise = fbm(particlePos + particleOffset);
        
        if (particleNoise > 0.6) {
          float particleIntensity = (particleNoise - 0.6) * 2.5;
          float particleFade = exp(-r * 0.5);
          particles += particleIntensity * particleFade * particleDensity;
        }
        
        particlePos *= 1.3;
      }
      
      // Radial energy streams
      float streams = 0.0;
      for (float i = 0.0; i < 8.0; i++) {
        float streamAngle = i * PI * 0.25;
        float angleDiff = abs(theta - streamAngle);
        angleDiff = min(angleDiff, 2.0 * PI - angleDiff);
        
        if (angleDiff < 0.1) {
          float streamIntensity = exp(-angleDiff * 10.0);
          float streamFade = exp(-r * 2.0);
          streams += streamIntensity * streamFade * 0.5;
        }
      }
      
      // Combine explosion components
      float explosion = max(max(core, shockwave), max(particles, streams));
      explosion = clamp(explosion, 0.0, 1.0);
      
      // Temperature-based coloring
      vec3 color = colorBack;
      
      if (explosion > 0.05) {
        // Temperature mapping
        float temperature = explosion * heat;
        temperature = clamp(temperature, 0.0, 1.0);
        
        float colorIndex = temperature * 4.0; // 5 colors, max index is 4
        int index1 = int(floor(colorIndex));
        int index2 = min(index1 + 1, 4);
        float t = fract(colorIndex);
        
        if (index1 < 5 && index2 < 5) {
          vec3 explosionColor = mix(colors[index1], colors[index2], t);
          color = mix(color, explosionColor, explosion);
        }
      }
      
      // Add shockwave color
      if (shockwave > 0.1) {
        color = mix(color, colorShockwave, shockwave * 0.5);
      }
      
      gl_FragColor = vec4(color, 1.0);
    }
  `
);

// Extend the material so it can be used in JSX
extend({ SupernovaBlastMaterial });

export default function SupernovaBlast({ 
  colors = ['#ffffff', '#ffff80', '#ff8040', '#ff4040', '#ff0040'],
  colorBack = '#000000',
  colorShockwave = '#4080ff',
  intensity = 1.5,
  expansion = 0.7,
  shockwaveWidth = 0.2,
  particleDensity = 0.8,
  energyPulse = 1.0,
  heat = 1.2,
  scale = 1,
  speed = 0.5,
  radius = 0.4,
  ...props 
}) {
  const materialRef = useRef();
  
  const colorArray = useMemo(() => {
    return colors.map(color => new THREE.Color(color));
  }, [colors]);
  
  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.time = state.clock.elapsedTime;
    }
  });
  
  return (
    <mesh {...props}>
      <planeGeometry args={[6, 6]} />
      <supernovaBlastMaterial
        ref={materialRef}
        time={0}
        colors={colorArray}
        colorBack={new THREE.Color(colorBack)}
        colorShockwave={new THREE.Color(colorShockwave)}
        intensity={intensity}
        expansion={expansion}
        shockwaveWidth={shockwaveWidth}
        particleDensity={particleDensity}
        energyPulse={energyPulse}
        heat={heat}
        scale={scale}
        speed={speed}
        radius={radius}
        resolution={new THREE.Vector2(window.innerWidth, window.innerHeight)}
      />
    </mesh>
  );
}