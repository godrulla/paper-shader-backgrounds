import React, { useRef, useMemo } from 'react';
import { useFrame, extend } from '@react-three/fiber';
import { shaderMaterial } from '@react-three/drei';
import * as THREE from 'three';

const CosmicDustMaterial = shaderMaterial(
  {
    time: 0,
    colors: [],
    colorBack: new THREE.Color('#000000'),
    particleSize: 0.3,
    density: 0.7,
    drift: 0.4,
    illumination: 0.6,
    scattering: 0.8,
    clumping: 0.5,
    scale: 1,
    speed: 0.1,
    windSpeed: 0.3,
    opacity: 0.7,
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
    uniform vec3 colors[4];
    uniform vec3 colorBack;
    uniform float particleSize;
    uniform float density;
    uniform float drift;
    uniform float illumination;
    uniform float scattering;
    uniform float clumping;
    uniform float scale;
    uniform float speed;
    uniform float windSpeed;
    uniform float opacity;
    uniform vec2 resolution;
    
    varying vec2 vUv;
    
    #define PI 3.14159265359
    
    // Hash function for randomness
    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
    }
    
    // 2D hash
    vec2 hash2(vec2 p) {
      return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453);
    }
    
    // Improved noise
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
    
    // Fractal noise for dust clouds
    float fbm(vec2 p) {
      float value = 0.0;
      float amplitude = 0.5;
      for (int i = 0; i < 5; i++) {
        value += amplitude * noise(p);
        p *= 2.0;
        amplitude *= 0.5;
      }
      return value;
    }
    
    // Voronoi for dust clumping
    float voronoi(vec2 p) {
      vec2 n = floor(p);
      vec2 f = fract(p);
      
      float minDist = 8.0;
      for (int j = -1; j <= 1; j++) {
        for (int i = -1; i <= 1; i++) {
          vec2 neighbor = vec2(float(i), float(j));
          vec2 point = neighbor + hash2(n + neighbor);
          vec2 diff = neighbor + point - f;
          float dist = length(diff);
          minDist = min(minDist, dist);
        }
      }
      
      return 1.0 - minDist;
    }
    
    void main() {
      vec2 uv = vUv;
      vec2 pos = (uv - 0.5) * 2.0 * scale;
      
      float t = time * speed;
      
      // Wind drift effect
      vec2 windOffset = vec2(
        sin(t * windSpeed * 0.7) * drift,
        cos(t * windSpeed * 0.5) * drift * 0.7
      );
      pos += windOffset;
      
      // Multiple scales of dust particles
      float dust = 0.0;
      float dustOpacity = 0.0;
      
      // Large dust clouds
      vec2 largePos = pos * 2.0 + t * 0.1;
      float largeDust = fbm(largePos) * density;
      dust += largeDust * 0.6;
      
      // Medium dust particles
      vec2 mediumPos = pos * 8.0 + windOffset * 2.0 + t * 0.2;
      float mediumDust = fbm(mediumPos) * density * 0.8;
      dust += mediumDust * 0.3;
      
      // Fine dust particles
      vec2 finePos = pos * 20.0 + windOffset * 4.0 + t * 0.3;
      float fineDust = noise(finePos) * density * 0.6;
      dust += fineDust * 0.1;
      
      // Dust clumping using Voronoi
      vec2 clumpPos = pos * 4.0 + t * 0.05;
      float clumps = voronoi(clumpPos) * clumping;
      dust *= (1.0 + clumps);
      
      // Light scattering effect
      vec2 lightDir = normalize(vec2(1.0, 0.5)); // Simulated light source
      float scatterAngle = dot(normalize(pos), lightDir);
      float scatter = pow(max(0.0, scatterAngle), 2.0) * scattering;
      
      // Forward scattering (brighter when looking toward light)
      float forwardScatter = pow(max(0.0, scatterAngle), 0.5) * scattering * 0.5;
      
      // Illumination gradient (dust closer to light source is brighter)
      float lightDistance = length(pos - lightDir * 0.5);
      float lighting = exp(-lightDistance * 2.0) * illumination;
      
      // Combine dust density
      dust = clamp(dust, 0.0, 1.0);
      dustOpacity = dust * opacity;
      
      // Enhanced brightness from scattering and illumination
      float brightness = 1.0 + scatter + forwardScatter + lighting;
      dust *= brightness;
      
      // Color based on particle size and illumination
      vec3 color = colorBack;
      
      if (dust > 0.05) {
        // Color mapping based on dust density and illumination
        float colorFactor = (dust + lighting * 0.5) / (1.0 + lighting * 0.5);
        float colorIndex = colorFactor * 3.0; // 4 colors, max index is 3
        int index1 = int(floor(colorIndex));
        int index2 = min(index1 + 1, 3);
        float t = fract(colorIndex);
        
        if (index1 < 4 && index2 < 4) {
          vec3 dustColor = mix(colors[index1], colors[index2], t);
          color = mix(color, dustColor, dustOpacity);
        }
      }
      
      // Add subtle twinkling effect for distant particles
      vec2 twinklePos = pos * 50.0 + t * 2.0;
      float twinkle = noise(twinklePos);
      if (twinkle > 0.95 && dust > 0.1) {
        color += vec3(0.1) * (twinkle - 0.95) * 20.0;
      }
      
      gl_FragColor = vec4(color, 1.0);
    }
  `
);

// Extend the material so it can be used in JSX
extend({ CosmicDustMaterial });

export default function CosmicDust({ 
  colors = ['#804020', '#ff8040', '#ffff80', '#ff4080'],
  colorBack = '#000000',
  particleSize = 0.3,
  density = 0.7,
  drift = 0.4,
  illumination = 0.6,
  scattering = 0.8,
  clumping = 0.5,
  scale = 1,
  speed = 0.1,
  windSpeed = 0.3,
  opacity = 0.7,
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
      <cosmicDustMaterial
        ref={materialRef}
        time={0}
        colors={colorArray}
        colorBack={new THREE.Color(colorBack)}
        particleSize={particleSize}
        density={density}
        drift={drift}
        illumination={illumination}
        scattering={scattering}
        clumping={clumping}
        scale={scale}
        speed={speed}
        windSpeed={windSpeed}
        opacity={opacity}
        resolution={new THREE.Vector2(window.innerWidth, window.innerHeight)}
      />
    </mesh>
  );
}