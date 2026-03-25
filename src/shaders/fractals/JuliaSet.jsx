import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useShaderStore } from '../../store/shaderStore';

const JULIA_SET_FRAGMENT = `
  uniform float u_time;
  uniform vec2 u_resolution;
  uniform vec2 u_c;
  uniform float u_zoom;
  uniform float u_maxIterations;
  uniform int u_colorScheme;
  
  varying vec2 vUv;
  
  // Color palettes
  vec3 rainbowPalette(float t) {
    vec3 a = vec3(0.5, 0.5, 0.5);
    vec3 b = vec3(0.5, 0.5, 0.5);
    vec3 c = vec3(1.0, 1.0, 1.0);
    vec3 d = vec3(0.0, 0.33, 0.67);
    return a + b * cos(6.28318 * (c * t + d));
  }
  
  vec3 firePalette(float t) {
    vec3 a = vec3(0.5, 0.0, 0.0);
    vec3 b = vec3(0.5, 0.5, 0.0);
    vec3 c = vec3(1.0, 1.0, 0.0);
    vec3 d = vec3(0.0, 0.1, 0.2);
    return a + b * cos(6.28318 * (c * t + d));
  }
  
  vec3 icePalette(float t) {
    vec3 a = vec3(0.0, 0.2, 0.5);
    vec3 b = vec3(0.2, 0.3, 0.5);
    vec3 c = vec3(0.2, 0.5, 1.0);
    vec3 d = vec3(0.0, 0.3, 0.6);
    return a + b * cos(6.28318 * (c * t + d));
  }
  
  vec3 electricPalette(float t) {
    vec3 a = vec3(0.1, 0.0, 0.5);
    vec3 b = vec3(0.4, 0.2, 0.5);
    vec3 c = vec3(1.0, 0.5, 0.2);
    vec3 d = vec3(0.0, 0.2, 0.4);
    return a + b * cos(6.28318 * (c * t + d));
  }
  
  int julia(vec2 z, vec2 c, int maxIter) {
    for(int i = 0; i < 1000; i++) {
      if(i >= maxIter) break;
      if(dot(z, z) > 4.0) return i;
      z = vec2(z.x * z.x - z.y * z.y, 2.0 * z.x * z.y) + c;
    }
    return maxIter;
  }
  
  void main() {
    vec2 uv = (vUv - 0.5) * 2.0;
    vec2 z = uv / u_zoom;
    
    // Animate the complex constant c
    vec2 c = u_c + vec2(
      sin(u_time * 0.2) * 0.1,
      cos(u_time * 0.15) * 0.1
    );
    
    int iterations = julia(z, c, int(u_maxIterations));
    
    if(iterations == int(u_maxIterations)) {
      gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
      return;
    }
    
    // Smooth coloring
    vec2 zFinal = z;
    for(int i = 0; i < 1000; i++) {
      if(i >= iterations) break;
      zFinal = vec2(zFinal.x * zFinal.x - zFinal.y * zFinal.y, 2.0 * zFinal.x * zFinal.y) + c;
    }
    
    float smoothIter = float(iterations) + 1.0 - log2(log2(dot(zFinal, zFinal)));
    float t = smoothIter / u_maxIterations;
    
    // Apply color scheme
    vec3 color;
    if(u_colorScheme == 0) {
      color = rainbowPalette(t);
    } else if(u_colorScheme == 1) {
      color = firePalette(t);
    } else if(u_colorScheme == 2) {
      color = icePalette(t);
    } else {
      color = electricPalette(t);
    }
    
    // Add some dynamic lighting effect
    float distFromCenter = length(z);
    float glow = 1.0 - smoothstep(0.0, 2.0, distFromCenter);
    color += glow * 0.2 * vec3(sin(u_time), cos(u_time * 1.3), sin(u_time * 0.7));
    
    gl_FragColor = vec4(color, 1.0);
  }
`;

function JuliaSetShader() {
  const meshRef = useRef();
  const { parameters } = useShaderStore();
  const params = parameters['julia-set'];
  
  const colorSchemeMap = {
    'rainbow': 0,
    'fire': 1,
    'ice': 2,
    'electric': 3
  };
  
  const shaderMaterial = useMemo(() => ({
    vertexShader: `
      attribute vec2 position;
      varying vec2 vUv;
      void main() {
        vUv = position * 0.5 + 0.5;
        gl_Position = vec4(position, 0.0, 1.0);
      }
    `,
    fragmentShader: JULIA_SET_FRAGMENT,
    uniforms: {
      u_time: { value: 0 },
      u_resolution: { value: [window.innerWidth, window.innerHeight] },
      u_c: { value: [params.cReal, params.cImag] },
      u_zoom: { value: params.zoom },
      u_maxIterations: { value: params.maxIterations },
      u_colorScheme: { value: colorSchemeMap[params.colorScheme] || 1 }
    }
  }), [params]);
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.material.uniforms.u_time.value = state.clock.elapsedTime;
      meshRef.current.material.uniforms.u_c.value = [params.cReal, params.cImag];
      meshRef.current.material.uniforms.u_zoom.value = params.zoom;
      meshRef.current.material.uniforms.u_maxIterations.value = params.maxIterations;
      meshRef.current.material.uniforms.u_colorScheme.value = colorSchemeMap[params.colorScheme] || 1;
    }
  });
  
  return (
    <mesh ref={meshRef}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial attach="material" {...shaderMaterial} />
    </mesh>
  );
}

export default function JuliaSet() {
  return (
    <Canvas style={{ width: '100vw', height: '100vh' }}>
      <JuliaSetShader />
    </Canvas>
  );
}