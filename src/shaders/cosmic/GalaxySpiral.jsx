import React, { useRef, useMemo } from 'react';
import { useFrame, extend } from '@react-three/fiber';
import { shaderMaterial } from '@react-three/drei';
import * as THREE from 'three';

const GalaxySpiralMaterial = shaderMaterial(
  {
    time: 0,
    colors: [],
    colorBack: new THREE.Color('#000000'),
    colorCore: new THREE.Color('#ffffff'),
    armCount: 4,
    armWidth: 0.3,
    armCurve: 1.8,
    rotation: 0.2,
    diskSize: 0.8,
    coreSize: 0.1,
    starDensity: 0.6,
    scale: 1,
    speed: 0.1,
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
    uniform vec3 colorCore;
    uniform float armCount;
    uniform float armWidth;
    uniform float armCurve;
    uniform float rotation;
    uniform float diskSize;
    uniform float coreSize;
    uniform float starDensity;
    uniform float scale;
    uniform float speed;
    uniform vec2 resolution;
    
    varying vec2 vUv;
    
    #define PI 3.14159265359
    #define TWO_PI 6.28318530718
    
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
    
    // Spiral arm function
    float spiralArm(vec2 pos, float armIndex) {
      float r = length(pos);
      float theta = atan(pos.y, pos.x);
      
      // Adjust angle for this arm
      float armAngle = theta + armIndex * TWO_PI / armCount;
      
      // Calculate spiral
      float spiralTheta = armAngle - armCurve * log(r + 0.1);
      spiralTheta += time * speed * rotation;
      
      // Wrap angle
      spiralTheta = mod(spiralTheta + PI, TWO_PI) - PI;
      
      // Arm intensity based on distance from spiral
      float armIntensity = exp(-abs(spiralTheta) / armWidth);
      
      // Fade with distance from center
      float radialFade = exp(-r * r / (diskSize * diskSize));
      
      return armIntensity * radialFade;
    }
    
    void main() {
      vec2 uv = vUv;
      vec2 center = vec2(0.5, 0.5);
      vec2 pos = (uv - center) * 2.0 * scale;
      
      float r = length(pos);
      float theta = atan(pos.y, pos.x);
      
      // Galaxy core
      float core = exp(-r * r / (coreSize * coreSize));
      
      // Calculate spiral arms
      float armTotal = 0.0;
      for (float i = 0.0; i < armCount; i++) {
        armTotal += spiralArm(pos, i);
      }
      
      // Add some turbulence to arms
      float turbulence = noise(pos * 20.0 + time * speed * 2.0) * 0.3;
      armTotal *= (1.0 + turbulence);
      
      // Star field
      vec2 starPos = pos * 50.0;
      float stars = 0.0;
      for (int i = 0; i < 3; i++) {
        float starNoise = noise(starPos + float(i) * 13.7);
        if (starNoise > 0.98) {
          stars += (starNoise - 0.98) * 50.0;
        }
        starPos *= 2.0;
      }
      stars *= starDensity;
      
      // Combine galaxy components
      float galaxy = max(core, armTotal);
      galaxy = clamp(galaxy, 0.0, 1.0);
      
      // Color based on galaxy structure
      vec3 color = colorBack;
      
      if (core > 0.1) {
        // Core is bright white/yellow
        color = mix(color, colorCore, core);
      }
      
      if (armTotal > 0.05) {
        // Arms have color gradient from center to edge
        float colorIndex = (r / diskSize) * 4.0; // 5 colors, max index is 4
        int index1 = int(floor(colorIndex));
        int index2 = min(index1 + 1, 4);
        float t = fract(colorIndex);
        
        if (index1 < 5 && index2 < 5) {
          vec3 armColor = mix(colors[index1], colors[index2], t);
          color = mix(color, armColor, armTotal);
        }
      }
      
      // Add stars
      color = mix(color, vec3(1.0), stars);
      
      gl_FragColor = vec4(color, 1.0);
    }
  `
);

// Extend the material so it can be used in JSX
extend({ GalaxySpiralMaterial });

export default function GalaxySpiral({ 
  colors = ['#ffff80', '#ff8040', '#ff4080', '#8040ff', '#4080ff'],
  colorBack = '#000000',
  colorCore = '#ffffff',
  armCount = 4,
  armWidth = 0.3,
  armCurve = 1.8,
  rotation = 0.2,
  diskSize = 0.8,
  coreSize = 0.1,
  starDensity = 0.6,
  scale = 1,
  speed = 0.1,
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
      <galaxySpiralMaterial
        ref={materialRef}
        time={0}
        colors={colorArray}
        colorBack={new THREE.Color(colorBack)}
        colorCore={new THREE.Color(colorCore)}
        armCount={armCount}
        armWidth={armWidth}
        armCurve={armCurve}
        rotation={rotation}
        diskSize={diskSize}
        coreSize={coreSize}
        starDensity={starDensity}
        scale={scale}
        speed={speed}
        resolution={new THREE.Vector2(window.innerWidth, window.innerHeight)}
      />
    </mesh>
  );
}