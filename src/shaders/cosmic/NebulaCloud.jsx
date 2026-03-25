import React, { useRef, useMemo } from 'react';
import { useFrame, extend } from '@react-three/fiber';
import { shaderMaterial } from '@react-three/drei';
import * as THREE from 'three';

const NebulaCloudMaterial = shaderMaterial(
  {
    time: 0,
    colors: [],
    colorBack: new THREE.Color('#000510'),
    density: 0.7,
    turbulence: 1.2,
    brightness: 0.8,
    contrast: 1.5,
    scale: 1,
    speed: 0.3,
    flow: 0.5,
    layers: 3,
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
    uniform float density;
    uniform float turbulence;
    uniform float brightness;
    uniform float contrast;
    uniform float scale;
    uniform float speed;
    uniform float flow;
    uniform float layers;
    uniform vec2 resolution;
    
    varying vec2 vUv;
    
    // Noise functions
    vec3 mod289(vec3 x) {
      return x - floor(x * (1.0 / 289.0)) * 289.0;
    }
    
    vec4 mod289(vec4 x) {
      return x - floor(x * (1.0 / 289.0)) * 289.0;
    }
    
    vec4 permute(vec4 x) {
      return mod289(((x*34.0)+1.0)*x);
    }
    
    vec4 taylorInvSqrt(vec4 r) {
      return 1.79284291400159 - 0.85373472095314 * r;
    }
    
    vec3 fade(vec3 t) {
      return t*t*t*(t*(t*6.0-15.0)+10.0);
    }
    
    // 3D Perlin noise
    float cnoise(vec3 P) {
      vec3 Pi0 = floor(P);
      vec3 Pi1 = Pi0 + vec3(1.0);
      Pi0 = mod289(Pi0);
      Pi1 = mod289(Pi1);
      vec3 Pf0 = fract(P);
      vec3 Pf1 = Pf0 - vec3(1.0);
      vec4 ix = vec4(Pi0.x, Pi1.x, Pi0.x, Pi1.x);
      vec4 iy = vec4(Pi0.yy, Pi1.yy);
      vec4 iz0 = Pi0.zzzz;
      vec4 iz1 = Pi1.zzzz;
      
      vec4 ixy = permute(permute(ix) + iy);
      vec4 ixy0 = permute(ixy + iz0);
      vec4 ixy1 = permute(ixy + iz1);
      
      vec4 gx0 = ixy0 * (1.0 / 7.0);
      vec4 gy0 = fract(floor(gx0) * (1.0 / 7.0)) - 0.5;
      gx0 = fract(gx0);
      vec4 gz0 = vec4(0.5) - abs(gx0) - abs(gy0);
      vec4 sz0 = step(gz0, vec4(0.0));
      gx0 -= sz0 * (step(0.0, gx0) - 0.5);
      gy0 -= sz0 * (step(0.0, gy0) - 0.5);
      
      vec4 gx1 = ixy1 * (1.0 / 7.0);
      vec4 gy1 = fract(floor(gx1) * (1.0 / 7.0)) - 0.5;
      gx1 = fract(gx1);
      vec4 gz1 = vec4(0.5) - abs(gx1) - abs(gy1);
      vec4 sz1 = step(gz1, vec4(0.0));
      gx1 -= sz1 * (step(0.0, gx1) - 0.5);
      gy1 -= sz1 * (step(0.0, gy1) - 0.5);
      
      vec3 g000 = vec3(gx0.x,gy0.x,gz0.x);
      vec3 g100 = vec3(gx0.y,gy0.y,gz0.y);
      vec3 g010 = vec3(gx0.z,gy0.z,gz0.z);
      vec3 g110 = vec3(gx0.w,gy0.w,gz0.w);
      vec3 g001 = vec3(gx1.x,gy1.x,gz1.x);
      vec3 g101 = vec3(gx1.y,gy1.y,gz1.y);
      vec3 g011 = vec3(gx1.z,gy1.z,gz1.z);
      vec3 g111 = vec3(gx1.w,gy1.w,gz1.w);
      
      vec4 norm0 = taylorInvSqrt(vec4(dot(g000, g000), dot(g010, g010), dot(g100, g100), dot(g110, g110)));
      g000 *= norm0.x;
      g010 *= norm0.y;
      g100 *= norm0.z;
      g110 *= norm0.w;
      vec4 norm1 = taylorInvSqrt(vec4(dot(g001, g001), dot(g011, g011), dot(g101, g101), dot(g111, g111)));
      g001 *= norm1.x;
      g011 *= norm1.y;
      g101 *= norm1.z;
      g111 *= norm1.w;
      
      float n000 = dot(g000, Pf0);
      float n100 = dot(g100, vec3(Pf1.x, Pf0.yz));
      float n010 = dot(g010, vec3(Pf0.x, Pf1.y, Pf0.z));
      float n110 = dot(g110, vec3(Pf1.xy, Pf0.z));
      float n001 = dot(g001, vec3(Pf0.xy, Pf1.z));
      float n101 = dot(g101, vec3(Pf1.x, Pf0.y, Pf1.z));
      float n011 = dot(g011, vec3(Pf0.x, Pf1.yz));
      float n111 = dot(g111, Pf1);
      
      vec3 fade_xyz = fade(Pf0);
      vec4 n_z = mix(vec4(n000, n100, n010, n110), vec4(n001, n101, n011, n111), fade_xyz.z);
      vec2 n_yz = mix(n_z.xy, n_z.zw, fade_xyz.y);
      float n_xyz = mix(n_yz.x, n_yz.y, fade_xyz.x);
      return 2.2 * n_xyz;
    }
    
    // Fractal Brownian Motion
    float fbm(vec3 p) {
      float value = 0.0;
      float amplitude = 0.5;
      float frequency = 1.0;
      
      for (int i = 0; i < int(layers); i++) {
        value += amplitude * cnoise(p * frequency);
        frequency *= 2.0;
        amplitude *= 0.5;
      }
      
      return value;
    }
    
    void main() {
      vec2 uv = vUv;
      vec2 st = (gl_FragCoord.xy / resolution.xy) * scale;
      
      // Create flowing motion
      vec3 pos = vec3(st, time * speed * 0.1);
      pos.x += flow * sin(time * speed * 0.2 + st.y * 3.14159);
      pos.y += flow * cos(time * speed * 0.15 + st.x * 3.14159);
      
      // Generate multiple noise layers
      float noise1 = fbm(pos * 2.0 + time * speed * 0.3);
      float noise2 = fbm(pos * 4.0 - time * speed * 0.2);
      float noise3 = fbm(pos * 8.0 + time * speed * 0.1);
      
      // Combine noises with turbulence
      float combinedNoise = noise1 * 0.5 + noise2 * 0.3 + noise3 * 0.2;
      combinedNoise = pow(abs(combinedNoise), 1.0 / turbulence);
      
      // Apply density and brightness
      float nebula = combinedNoise * density;
      nebula = pow(nebula, 1.0 / brightness);
      nebula = (nebula - 0.5) * contrast + 0.5;
      nebula = clamp(nebula, 0.0, 1.0);
      
      // Color mixing based on density and temperature
      vec3 color = colorBack;
      
      if (nebula > 0.1) {
        float colorIndex = nebula * 4.0; // 5 colors, so max index is 4
        int index1 = int(floor(colorIndex));
        int index2 = min(index1 + 1, 4);
        float t = fract(colorIndex);
        
        if (index1 < 5 && index2 < 5) {
          color = mix(colors[index1], colors[index2], t);
        }
      }
      
      // Final color mixing
      vec3 finalColor = mix(colorBack, color, nebula);
      
      gl_FragColor = vec4(finalColor, 1.0);
    }
  `
);

// Extend the material so it can be used in JSX
extend({ NebulaCloudMaterial });

export default function NebulaCloud({ 
  colors = ['#ff0040', '#ff4080', '#8040ff', '#4080ff', '#40ffff'],
  colorBack = '#000510',
  density = 0.7,
  turbulence = 1.2,
  brightness = 0.8,
  contrast = 1.5,
  scale = 1,
  speed = 0.3,
  flow = 0.5,
  layers = 3,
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
      <nebulaCloudMaterial
        ref={materialRef}
        time={0}
        colors={colorArray}
        colorBack={new THREE.Color(colorBack)}
        density={density}
        turbulence={turbulence}
        brightness={brightness}
        contrast={contrast}
        scale={scale}
        speed={speed}
        flow={flow}
        layers={layers}
        resolution={new THREE.Vector2(window.innerWidth, window.innerHeight)}
      />
    </mesh>
  );
}