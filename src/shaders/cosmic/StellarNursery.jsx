import React, { useRef, useMemo } from 'react';
import { useFrame, extend } from '@react-three/fiber';
import { shaderMaterial } from '@react-three/drei';
import * as THREE from 'three';

const StellarNurseryMaterial = shaderMaterial(
  {
    time: 0,
    colors: [],
    colorBack: new THREE.Color('#000510'),
    colorDust: new THREE.Color('#804020'),
    starFormationRate: 0.6,
    dustDensity: 0.5,
    gasTemperature: 0.8,
    magneticField: 0.4,
    brightness: 1.0,
    turbulence: 0.9,
    scale: 1,
    speed: 0.2,
    compression: 0.7,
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
    uniform vec3 colorDust;
    uniform float starFormationRate;
    uniform float dustDensity;
    uniform float gasTemperature;
    uniform float magneticField;
    uniform float brightness;
    uniform float turbulence;
    uniform float scale;
    uniform float speed;
    uniform float compression;
    uniform vec2 resolution;
    
    varying vec2 vUv;
    
    #define PI 3.14159265359
    
    // Hash function
    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
    }
    
    // Improved noise function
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
    
    // Fractal Brownian Motion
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
    
    // Voronoi-like cell structure for gas clouds
    vec2 voronoi(vec2 p) {
      vec2 n = floor(p);
      vec2 f = fract(p);
      
      float minDist = 8.0;
      vec2 minPoint;
      
      for (int j = -1; j <= 1; j++) {
        for (int i = -1; i <= 1; i++) {
          vec2 neighbor = vec2(float(i), float(j));
          vec2 point = neighbor + hash(n + neighbor) * vec2(1.0);
          vec2 diff = neighbor + point - f;
          float dist = length(diff);
          
          if (dist < minDist) {
            minDist = dist;
            minPoint = point;
          }
        }
      }
      
      return vec2(minDist, hash(n + minPoint));
    }
    
    void main() {
      vec2 uv = vUv;
      vec2 pos = (uv - 0.5) * 2.0 * scale;
      
      float t = time * speed;
      
      // Gas cloud structure using Voronoi cells
      vec2 cloudPos = pos * 3.0 + vec2(t * 0.1, t * 0.05);
      vec2 cloud = voronoi(cloudPos);
      float gasDensity = 1.0 - cloud.x;
      
      // Turbulent motion in gas
      vec2 turbulentPos = pos * 8.0 + vec2(sin(t * 0.3), cos(t * 0.2)) * turbulence;
      float turbulentNoise = fbm(turbulentPos + t * 0.5);
      gasDensity *= (0.7 + 0.3 * turbulentNoise);
      
      // Dust lanes and filaments
      vec2 dustPos = pos * 12.0 + vec2(t * 0.08, t * 0.12);
      float dustPattern = fbm(dustPos);
      dustPattern = pow(dustPattern, 2.0); // Create filamentary structure
      dustPattern *= dustDensity;
      
      // Magnetic field effects (creates streaming patterns)
      vec2 fieldPos = pos * 6.0;
      float fieldAngle = sin(fieldPos.x * PI + t * 0.2) * magneticField;
      vec2 fieldOffset = vec2(cos(fieldAngle), sin(fieldAngle)) * 0.5;
      float fieldPattern = fbm(fieldPos + fieldOffset);
      
      // Star formation regions (bright, hot spots)
      vec2 starPos = pos * 5.0 + t * 0.1;
      float starNoise = noise(starPos);
      float starFormation = 0.0;
      
      if (starNoise > (1.0 - starFormationRate) && gasDensity > 0.3) {
        starFormation = pow((starNoise - (1.0 - starFormationRate)) / starFormationRate, 2.0);
        starFormation *= compression; // Gravitational collapse effect
      }
      
      // Gas compression and heating
      float compression_effect = gasDensity * compression;
      float temperature = gasTemperature + starFormation * 2.0 + compression_effect;
      
      // Combine all elements
      float totalDensity = gasDensity + dustPattern * 0.5 + fieldPattern * 0.3;
      totalDensity = clamp(totalDensity, 0.0, 1.0);
      
      // Color based on temperature and composition
      vec3 color = colorBack;
      
      // Dust color for cold regions
      if (dustPattern > 0.1 && temperature < 0.5) {
        color = mix(color, colorDust, dustPattern * 2.0);
      }
      
      // Hot gas coloring based on temperature
      if (totalDensity > 0.1) {
        float colorIndex = temperature * 4.0; // 5 colors, max index is 4
        int index1 = int(floor(colorIndex));
        int index2 = min(index1 + 1, 4);
        float t = fract(colorIndex);
        
        if (index1 < 5 && index2 < 5) {
          vec3 gasColor = mix(colors[index1], colors[index2], t);
          color = mix(color, gasColor, totalDensity * brightness);
        }
      }
      
      // Star formation regions are brightest
      if (starFormation > 0.1) {
        vec3 hotColor = mix(colors[4], vec3(1.0), starFormation); // Last color index is 4
        color = mix(color, hotColor, starFormation * brightness);
      }
      
      gl_FragColor = vec4(color, 1.0);
    }
  `
);

// Extend the material so it can be used in JSX
extend({ StellarNurseryMaterial });

export default function StellarNursery({ 
  colors = ['#ff4080', '#ff8040', '#ffff80', '#80ff40', '#4080ff'],
  colorBack = '#000510',
  colorDust = '#804020',
  starFormationRate = 0.6,
  dustDensity = 0.5,
  gasTemperature = 0.8,
  magneticField = 0.4,
  brightness = 1.0,
  turbulence = 0.9,
  scale = 1,
  speed = 0.2,
  compression = 0.7,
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
      <stellarNurseryMaterial
        ref={materialRef}
        time={0}
        colors={colorArray}
        colorBack={new THREE.Color(colorBack)}
        colorDust={new THREE.Color(colorDust)}
        starFormationRate={starFormationRate}
        dustDensity={dustDensity}
        gasTemperature={gasTemperature}
        magneticField={magneticField}
        brightness={brightness}
        turbulence={turbulence}
        scale={scale}
        speed={speed}
        compression={compression}
        resolution={new THREE.Vector2(window.innerWidth, window.innerHeight)}
      />
    </mesh>
  );
}