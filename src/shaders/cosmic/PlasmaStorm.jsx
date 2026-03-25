import React, { useRef, useMemo } from 'react';
import { useFrame, extend } from '@react-three/fiber';
import { shaderMaterial } from '@react-three/drei';
import * as THREE from 'three';

const PlasmaStormMaterial = shaderMaterial(
  {
    time: 0,
    colors: [],
    colorBack: new THREE.Color('#000020'),
    colorLightning: new THREE.Color('#ffffff'),
    electricIntensity: 1.3,
    magneticStrength: 0.9,
    plasmaDensity: 0.8,
    temperature: 1.5,
    turbulence: 1.4,
    dischargeProbability: 0.6,
    scale: 1,
    speed: 0.7,
    chaos: 1.0,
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
    uniform vec3 colorLightning;
    uniform float electricIntensity;
    uniform float magneticStrength;
    uniform float plasmaDensity;
    uniform float temperature;
    uniform float turbulence;
    uniform float dischargeProbability;
    uniform float scale;
    uniform float speed;
    uniform float chaos;
    uniform vec2 resolution;
    
    varying vec2 vUv;
    
    #define PI 3.14159265359
    #define TWO_PI 6.28318530718
    
    // Hash functions
    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
    }
    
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
    
    // Fractal noise for turbulence
    float fbm(vec2 p) {
      float value = 0.0;
      float amplitude = 0.5;
      for (int i = 0; i < 6; i++) {
        value += amplitude * noise(p);
        p *= 2.0;
        amplitude *= 0.5;
      }
      return value;
    }
    
    // Electric field lines
    float electricField(vec2 p, vec2 charge1, vec2 charge2) {
      vec2 field1 = normalize(p - charge1) / (length(p - charge1) + 0.1);
      vec2 field2 = normalize(p - charge2) / (length(p - charge2) + 0.1);
      return length(field1 + field2);
    }
    
    // Lightning bolt generation
    float lightning(vec2 p, vec2 start, vec2 end, float thickness) {
      vec2 dir = end - start;
      vec2 toPoint = p - start;
      float projLength = dot(toPoint, dir) / dot(dir, dir);
      projLength = clamp(projLength, 0.0, 1.0);
      
      vec2 projected = start + projLength * dir;
      float distance = length(p - projected);
      
      // Add branching noise
      float branchNoise = noise(p * 20.0 + time * speed * 3.0) * 0.1;
      distance += branchNoise;
      
      return exp(-distance / thickness);
    }
    
    void main() {
      vec2 uv = vUv;
      vec2 pos = (uv - 0.5) * 2.0 * scale;
      
      float t = time * speed;
      
      // Plasma turbulence
      vec2 turbulentPos = pos * 4.0 + vec2(sin(t * 0.7), cos(t * 0.5)) * turbulence;
      float plasmaField = fbm(turbulentPos + t * 0.3) * plasmaDensity;
      
      // Magnetic field effects (creates swirling patterns)
      vec2 magneticPos = pos * 3.0;
      float magneticAngle = atan(magneticPos.y, magneticPos.x) + t * magneticStrength * 0.5;
      vec2 magneticOffset = vec2(cos(magneticAngle), sin(magneticAngle)) * magneticStrength * 0.3;
      float magneticField = fbm(magneticPos + magneticOffset);
      
      // Electric charge positions (moving)
      vec2 charge1 = vec2(sin(t * 0.3) * 0.7, cos(t * 0.4) * 0.6);
      vec2 charge2 = vec2(cos(t * 0.5) * 0.8, sin(t * 0.6) * 0.5);
      vec2 charge3 = vec2(sin(t * 0.7) * 0.5, cos(t * 0.3) * 0.7);
      
      // Electric field intensity
      float electric = 0.0;
      electric += electricField(pos, charge1, charge2) * electricIntensity;
      electric += electricField(pos, charge2, charge3) * electricIntensity * 0.7;
      electric += electricField(pos, charge3, charge1) * electricIntensity * 0.5;
      
      // Lightning bolts
      float bolts = 0.0;
      
      // Main lightning bolts
      if (hash(floor(t * 10.0) * vec2(1.0)) > (1.0 - dischargeProbability)) {
        bolts += lightning(pos, charge1, charge2, 0.05);
      }
      
      if (hash(floor(t * 8.0) * vec2(2.0)) > (1.0 - dischargeProbability * 0.8)) {
        bolts += lightning(pos, charge2, charge3, 0.03);
      }
      
      if (hash(floor(t * 12.0) * vec2(3.0)) > (1.0 - dischargeProbability * 0.6)) {
        bolts += lightning(pos, charge3, charge1, 0.04);
      }
      
      // Chaotic micro-discharges
      vec2 chaosPos = pos * 15.0 + t * chaos;
      float chaosNoise = noise(chaosPos);
      if (chaosNoise > 0.85 && electric > 0.3) {
        float microBolt = (chaosNoise - 0.85) * 6.67; // Normalize to 0-1
        bolts += microBolt * 0.3;
      }
      
      // Plasma glow based on temperature and density
      float plasma = plasmaField + magneticField * 0.5 + electric * 0.3;
      plasma = clamp(plasma, 0.0, 1.0);
      
      // Temperature effects
      float tempFactor = temperature * plasma;
      tempFactor = clamp(tempFactor, 0.0, 1.0);
      
      // Color based on plasma temperature and electric activity
      vec3 color = colorBack;
      
      if (plasma > 0.1) {
        // Temperature-based color mapping
        float colorIndex = tempFactor * 4.0; // 5 colors, max index is 4
        int index1 = int(floor(colorIndex));
        int index2 = min(index1 + 1, 4);
        float t = fract(colorIndex);
        
        if (index1 < 5 && index2 < 5) {
          vec3 plasmaColor = mix(colors[index1], colors[index2], t);
          color = mix(color, plasmaColor, plasma);
        }
      }
      
      // Lightning color
      if (bolts > 0.1) {
        color = mix(color, colorLightning, bolts);
      }
      
      // Electric discharge glow
      if (electric > 0.5) {
        vec3 electricGlow = mix(colors[4], colorLightning, 0.5); // Last color index is 4
        color = mix(color, electricGlow, (electric - 0.5) * 0.4);
      }
      
      gl_FragColor = vec4(color, 1.0);
    }
  `
);

// Extend the material so it can be used in JSX
extend({ PlasmaStormMaterial });

export default function PlasmaStorm({ 
  colors = ['#ff0080', '#ff4040', '#ffff40', '#40ff80', '#4040ff'],
  colorBack = '#000020',
  colorLightning = '#ffffff',
  electricIntensity = 1.3,
  magneticStrength = 0.9,
  plasmaDensity = 0.8,
  temperature = 1.5,
  turbulence = 1.4,
  dischargeProbability = 0.6,
  scale = 1,
  speed = 0.7,
  chaos = 1.0,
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
      <plasmaStormMaterial
        ref={materialRef}
        time={0}
        colors={colorArray}
        colorBack={new THREE.Color(colorBack)}
        colorLightning={new THREE.Color(colorLightning)}
        electricIntensity={electricIntensity}
        magneticStrength={magneticStrength}
        plasmaDensity={plasmaDensity}
        temperature={temperature}
        turbulence={turbulence}
        dischargeProbability={dischargeProbability}
        scale={scale}
        speed={speed}
        chaos={chaos}
        resolution={new THREE.Vector2(window.innerWidth, window.innerHeight)}
      />
    </mesh>
  );
}