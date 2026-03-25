import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useShaderStore } from '../../store/shaderStore';
import * as THREE from 'three';

const MOTION_AFTEREFFECT_FRAGMENT = `
  uniform float u_time;
  uniform vec2 u_resolution;
  uniform float u_rotationSpeed;
  uniform float u_radius;
  uniform float u_segments;
  uniform float u_contrast;
  
  varying vec2 vUv;
  
  void main() {
    vec2 uv = (vUv - 0.5) * 2.0;
    vec2 pos = uv * u_resolution / min(u_resolution.x, u_resolution.y);
    
    float radius = length(pos);
    float angle = atan(pos.y, pos.x);
    
    // Create rotating spiral pattern
    float spiralAngle = angle + radius * 10.0 + u_time * u_rotationSpeed;
    
    // Create concentric rings with alternating colors
    float ringPattern = 0.0;
    float ringWidth = 0.1;
    
    for(float i = 0.0; i < 20.0; i++) {
      float ringRadius = i * ringWidth;
      float ringMask = smoothstep(ringRadius - 0.02, ringRadius, radius) - 
                       smoothstep(ringRadius, ringRadius + 0.02, radius);
      
      if(ringMask > 0.0) {
        // Alternate pattern direction for each ring
        float direction = mod(i, 2.0) * 2.0 - 1.0;
        float segments = sin(spiralAngle * u_segments * direction);
        ringPattern += ringMask * (segments > 0.0 ? 1.0 : 0.0);
      }
    }
    
    // Add central spiral
    if(radius < u_radius) {
      float centerSpiral = sin(spiralAngle * u_segments * 2.0);
      ringPattern = centerSpiral > 0.0 ? 1.0 : 0.0;
    }
    
    // Apply contrast
    ringPattern = pow(ringPattern, u_contrast);
    
    // Create high contrast black and white pattern
    vec3 color = vec3(ringPattern);
    
    // Add some edge enhancement for stronger effect
    vec2 gradient = vec2(
      dFdx(ringPattern),
      dFdy(ringPattern)
    );
    float edge = length(gradient) * 10.0;
    color = mix(color, vec3(1.0), edge);
    
    gl_FragColor = vec4(color, 1.0);
  }
`;

function MotionAftereffectShader() {
  const meshRef = useRef();
  const { parameters } = useShaderStore();
  const params = parameters['motion-aftereffect'] || { rotationSpeed: 2.0, radius: 0.3, segments: 16, contrast: 1.0 };
  
  const shaderMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: MOTION_AFTEREFFECT_FRAGMENT,
      uniforms: {
        u_time: { value: 0 },
        u_resolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
        u_rotationSpeed: { value: params.rotationSpeed },
        u_radius: { value: params.radius },
        u_segments: { value: params.segments },
        u_contrast: { value: params.contrast }
      }
    });
  }, [params]);
  
  useFrame((state) => {
    if (meshRef.current && meshRef.current.material) {
      meshRef.current.material.uniforms.u_time.value = state.clock.elapsedTime;
      meshRef.current.material.uniforms.u_rotationSpeed.value = params.rotationSpeed;
      meshRef.current.material.uniforms.u_radius.value = params.radius;
      meshRef.current.material.uniforms.u_segments.value = params.segments;
      meshRef.current.material.uniforms.u_contrast.value = params.contrast;
    }
  });
  
  return (
    <mesh ref={meshRef}>
      <planeGeometry args={[4, 4]} />
      <primitive object={shaderMaterial} attach="material" />
    </mesh>
  );
}

export default function MotionAftereffect() {
  return (
    <Canvas style={{ width: '100vw', height: '100vh' }} camera={{ position: [0, 0, 2] }}>
      <MotionAftereffectShader />
    </Canvas>
  );
}