import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useShaderStore } from '../../store/shaderStore';

const MANDELBROT_FRAGMENT = `
  uniform float u_time;
  uniform vec2 u_resolution;
  uniform float u_zoom;
  uniform vec2 u_center;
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
  
  int mandelbrot(vec2 c, int maxIter) {
    vec2 z = vec2(0.0);
    for(int i = 0; i < 1000; i++) {
      if(i >= maxIter) break;
      if(dot(z, z) > 4.0) return i;
      z = vec2(z.x * z.x - z.y * z.y, 2.0 * z.x * z.y) + c;
    }
    return maxIter;
  }
  
  void main() {
    vec2 uv = (vUv - 0.5) * 2.0;
    vec2 c = u_center + uv / u_zoom;
    
    // Add some dynamic movement
    c += vec2(sin(u_time * 0.1) * 0.01, cos(u_time * 0.15) * 0.01) / u_zoom;
    
    int iterations = mandelbrot(c, int(u_maxIterations));
    
    if(iterations == int(u_maxIterations)) {
      gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
      return;
    }
    
    // Smooth coloring
    vec2 z = vec2(0.0);
    for(int i = 0; i < 1000; i++) {
      if(i >= iterations) break;
      z = vec2(z.x * z.x - z.y * z.y, 2.0 * z.x * z.y) + c;
    }
    
    float smoothIter = float(iterations) + 1.0 - log2(log2(dot(z, z)));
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
    
    // Add some glow effect
    float glow = 1.0 - smoothstep(0.0, 0.1, t);
    color += glow * 0.3;
    
    gl_FragColor = vec4(color, 1.0);
  }
`;

function MandelbrotShader() {
  const meshRef = useRef();
  const { parameters } = useShaderStore();
  const params = parameters['mandelbrot'];
  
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
    fragmentShader: MANDELBROT_FRAGMENT,
    uniforms: {
      u_time: { value: 0 },
      u_resolution: { value: [window.innerWidth, window.innerHeight] },
      u_zoom: { value: params.zoom },
      u_center: { value: [params.centerX, params.centerY] },
      u_maxIterations: { value: params.maxIterations },
      u_colorScheme: { value: colorSchemeMap[params.colorScheme] || 0 }
    }
  }), [params]);
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.material.uniforms.u_time.value = state.clock.elapsedTime;
      meshRef.current.material.uniforms.u_zoom.value = params.zoom;
      meshRef.current.material.uniforms.u_center.value = [params.centerX, params.centerY];
      meshRef.current.material.uniforms.u_maxIterations.value = params.maxIterations;
      meshRef.current.material.uniforms.u_colorScheme.value = colorSchemeMap[params.colorScheme] || 0;
    }
  });
  
  return (
    <mesh ref={meshRef}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial attach="material" {...shaderMaterial} />
    </mesh>
  );
}

export default function Mandelbrot() {
  return (
    <Canvas style={{ width: '100vw', height: '100vh' }}>
      <MandelbrotShader />
    </Canvas>
  );
}