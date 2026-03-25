import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useShaderStore } from '../../store/shaderStore';

const MOIRE_PATTERN_FRAGMENT = `
  uniform float u_time;
  uniform vec2 u_resolution;
  uniform float u_frequency1;
  uniform float u_frequency2;
  uniform float u_angle1;
  uniform float u_angle2;
  uniform float u_opacity;
  
  varying vec2 vUv;
  
  void main() {
    vec2 uv = (vUv - 0.5) * 2.0;
    vec2 pos = uv * u_resolution / min(u_resolution.x, u_resolution.y);
    
    // First grid pattern
    vec2 rotPos1 = mat2(
      cos(u_angle1 + u_time * 0.1), -sin(u_angle1 + u_time * 0.1),
      sin(u_angle1 + u_time * 0.1), cos(u_angle1 + u_time * 0.1)
    ) * pos;
    
    float pattern1 = sin(rotPos1.x * u_frequency1) * sin(rotPos1.y * u_frequency1);
    pattern1 = smoothstep(-0.1, 0.1, pattern1);
    
    // Second grid pattern
    vec2 rotPos2 = mat2(
      cos(u_angle2 - u_time * 0.05), -sin(u_angle2 - u_time * 0.05),
      sin(u_angle2 - u_time * 0.05), cos(u_angle2 - u_time * 0.05)
    ) * pos;
    
    float pattern2 = sin(rotPos2.x * u_frequency2) * sin(rotPos2.y * u_frequency2);
    pattern2 = smoothstep(-0.1, 0.1, pattern2);
    
    // Create moiré interference
    float interference = pattern1 * pattern2;
    
    // Add some dynamic movement to enhance the effect
    float wave = sin(length(pos) * 5.0 - u_time * 2.0) * 0.5 + 0.5;
    interference = mix(interference, wave, 0.2);
    
    // Create color based on interference
    vec3 color1 = vec3(0.2, 0.6, 1.0);
    vec3 color2 = vec3(1.0, 0.3, 0.6);
    vec3 backgroundColor = vec3(0.05, 0.05, 0.1);
    
    vec3 finalColor = mix(backgroundColor, mix(color1, color2, interference), u_opacity);
    
    // Add some glow effect
    float glow = smoothstep(0.0, 1.0, interference);
    finalColor += glow * vec3(0.1, 0.2, 0.3);
    
    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

function MoirePatternShader() {
  const meshRef = useRef();
  const { parameters } = useShaderStore();
  const params = parameters['moire-pattern'];
  
  const shaderMaterial = useMemo(() => ({
    vertexShader: `
      attribute vec2 position;
      varying vec2 vUv;
      void main() {
        vUv = position * 0.5 + 0.5;
        gl_Position = vec4(position, 0.0, 1.0);
      }
    `,
    fragmentShader: MOIRE_PATTERN_FRAGMENT,
    uniforms: {
      u_time: { value: 0 },
      u_resolution: { value: [window.innerWidth, window.innerHeight] },
      u_frequency1: { value: params.frequency1 },
      u_frequency2: { value: params.frequency2 },
      u_angle1: { value: params.angle1 * Math.PI / 180 },
      u_angle2: { value: params.angle2 * Math.PI / 180 },
      u_opacity: { value: params.opacity }
    }
  }), [params]);
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.material.uniforms.u_time.value = state.clock.elapsedTime;
      meshRef.current.material.uniforms.u_frequency1.value = params.frequency1;
      meshRef.current.material.uniforms.u_frequency2.value = params.frequency2;
      meshRef.current.material.uniforms.u_angle1.value = params.angle1 * Math.PI / 180;
      meshRef.current.material.uniforms.u_angle2.value = params.angle2 * Math.PI / 180;
      meshRef.current.material.uniforms.u_opacity.value = params.opacity;
    }
  });
  
  return (
    <mesh ref={meshRef}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial attach="material" {...shaderMaterial} />
    </mesh>
  );
}

export default function MoirePattern() {
  return (
    <Canvas style={{ width: '100vw', height: '100vh' }}>
      <MoirePatternShader />
    </Canvas>
  );
}