import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useShaderStore } from '../../store/shaderStore';
import * as THREE from 'three';

const FRASER_SPIRAL_FRAGMENT = `
  uniform float u_time;
  uniform vec2 u_resolution;
  uniform float u_spiralCount;
  uniform float u_rotationSpeed;
  uniform float u_thickness;
  
  varying vec2 vUv;
  
  void main() {
    vec2 uv = (vUv - 0.5) * 2.0;
    vec2 pos = uv;
    
    float radius = length(pos);
    float angle = atan(pos.y, pos.x);
    
    // Create the Fraser spiral illusion
    float spiralAngle = angle + u_time * u_rotationSpeed;
    
    // Create concentric arcs that appear as a spiral
    float pattern = 0.0;
    for(float i = 0.0; i < 20.0; i++) {
      float ringRadius = (i + 1.0) * 0.1;
      float ringWidth = u_thickness;
      
      if(abs(radius - ringRadius) < ringWidth) {
        // Create segmented arcs
        float segmentAngle = spiralAngle + i * 0.5;
        float segments = sin(segmentAngle * u_spiralCount);
        
        if(segments > 0.0) {
          pattern = 1.0;
          break;
        }
      }
    }
    
    // Create high contrast pattern
    vec3 color = pattern > 0.5 ? vec3(1.0) : vec3(0.0);
    
    gl_FragColor = vec4(color, 1.0);
  }
`;

function FraserSpiralShader() {
  const meshRef = useRef();
  const { parameters } = useShaderStore();
  const params = parameters['fraser-spiral'] || { spiralCount: 20, rotationSpeed: 0.5, thickness: 0.1 };
  
  const shaderMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: FRASER_SPIRAL_FRAGMENT,
      uniforms: {
        u_time: { value: 0 },
        u_resolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
        u_spiralCount: { value: params.spiralCount },
        u_rotationSpeed: { value: params.rotationSpeed },
        u_thickness: { value: params.thickness }
      }
    });
  }, [params]);
  
  useFrame((state) => {
    if (meshRef.current && meshRef.current.material) {
      meshRef.current.material.uniforms.u_time.value = state.clock.elapsedTime;
      meshRef.current.material.uniforms.u_spiralCount.value = params.spiralCount;
      meshRef.current.material.uniforms.u_rotationSpeed.value = params.rotationSpeed;
      meshRef.current.material.uniforms.u_thickness.value = params.thickness;
    }
  });
  
  return (
    <mesh ref={meshRef}>
      <planeGeometry args={[4, 4]} />
      <primitive object={shaderMaterial} attach="material" />
    </mesh>
  );
}

export default function FraserSpiral() {
  return (
    <Canvas style={{ width: '100vw', height: '100vh' }} camera={{ position: [0, 0, 2] }}>
      <FraserSpiralShader />
    </Canvas>
  );
}