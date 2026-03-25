import React, { useRef, useMemo } from 'react';
import { useFrame, extend } from '@react-three/fiber';
import { shaderMaterial } from '@react-three/drei';
import { useShaderStore } from '../../store/shaderStore';
import * as THREE from 'three';

const InteractiveWavesMaterial = shaderMaterial(
  {
    time: 0,
    colors: [],
    colorBack: new THREE.Color('#0f3460'),
    colorFront: new THREE.Color('#16537e'),
    amplitude: 1.2,
    frequency: 2.0,
    speed: 2.0,
    scale: 1.0,
    direction: 1.0,
    cornerRadius: 0.5,
    waveCount: 5,
    mouseX: 0.0,
    mouseY: 0.0,
    mouseVelocityX: 0.0,
    mouseVelocityY: 0.0,
    mousePressed: false,
    interactionStrength: 1.0,
    resolution: new THREE.Vector2(1920, 1080)
  },
  // Vertex shader
  `
    varying vec2 vUv;
    uniform float time;
    uniform float mouseX;
    uniform float mouseY;
    uniform float interactionStrength;
    
    void main() {
      vUv = uv;
      vec3 pos = position;
      
      // Add mouse-influenced vertex displacement
      float distToMouse = distance(uv, vec2((mouseX + 1.0) * 0.5, (-mouseY + 1.0) * 0.5));
      float mouseInfluence = (1.0 - smoothstep(0.0, 0.5, distToMouse)) * interactionStrength * 0.1;
      pos.z += sin(distToMouse * 20.0 - time * 3.0) * mouseInfluence;
      
      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
  `,
  // Fragment shader
  `
    uniform float time;
    uniform vec3 colors[4];
    uniform vec3 colorBack;
    uniform vec3 colorFront;
    uniform float amplitude;
    uniform float frequency;
    uniform float speed;
    uniform float scale;
    uniform float direction;
    uniform float cornerRadius;
    uniform float waveCount;
    uniform float mouseX;
    uniform float mouseY;
    uniform float mouseVelocityX;
    uniform float mouseVelocityY;
    uniform bool mousePressed;
    uniform float interactionStrength;
    uniform vec2 resolution;
    
    varying vec2 vUv;
    
    void main() {
      vec2 uv = vUv * scale;
      vec2 mousePos = vec2((mouseX + 1.0) * 0.5, (-mouseY + 1.0) * 0.5);
      
      // Create multiple wave layers with mouse interaction
      float wave = 0.0;
      float mouseInfluence = 0.0;
      
      // Calculate distance to mouse for interactive effects
      float distToMouse = distance(uv, mousePos);
      mouseInfluence = (1.0 - smoothstep(0.0, 0.8, distToMouse)) * interactionStrength;
      
      for (float i = 0.0; i < waveCount; i++) {
        float layerSpeed = speed * (1.0 + i * 0.1);
        float layerFreq = frequency * (1.0 + i * 0.2);
        float layerAmp = amplitude * (1.0 - i * 0.15);
        
        // Mouse creates ripples
        float ripple = 0.0;
        if (mousePressed) {
          ripple = sin(distToMouse * 15.0 - time * 8.0) * mouseInfluence * 0.5;
        }
        
        // Base wave motion with mouse velocity influence
        float waveX = sin(uv.x * layerFreq + time * layerSpeed * direction + mouseVelocityX * 2.0) * layerAmp;
        float waveY = cos(uv.y * layerFreq + time * layerSpeed + mouseVelocityY * 2.0) * layerAmp;
        
        // Combine waves with mouse interaction
        wave += (waveX + waveY + ripple) / waveCount;
      }
      
      // Mouse creates directional flow
      vec2 flowDirection = normalize(vec2(mouseVelocityX, mouseVelocityY) + vec2(0.1));
      float flow = sin(dot(uv, flowDirection) * 8.0 + time * 2.0) * mouseInfluence * 0.3;
      
      wave += flow;
      
      // Color mixing based on wave intensity and mouse proximity
      vec3 waveColor = mix(colorBack, colorFront, smoothstep(-1.0, 1.0, wave));
      
      // Add mouse glow effect
      if (length(vec2(mouseVelocityX, mouseVelocityY)) > 0.01) {
        float glow = exp(-distToMouse * 3.0) * mouseInfluence;
        vec3 glowColor = colors.length > 2 ? colors[2] : vec3(1.0, 0.8, 0.6);
        waveColor = mix(waveColor, glowColor, glow * 0.4);
      }
      
      // Mouse press creates bright spots
      if (mousePressed) {
        float pressGlow = exp(-distToMouse * 8.0) * interactionStrength;
        vec3 pressColor = colors.length > 3 ? colors[3] : vec3(1.0, 1.0, 1.0);
        waveColor = mix(waveColor, pressColor, pressGlow * 0.6);
      }
      
      gl_FragColor = vec4(waveColor, 1.0);
    }
  `
);

extend({ InteractiveWavesMaterial });

export default function InteractiveWaves(props) {
  const meshRef = useRef();
  const materialRef = useRef();
  
  const { 
    mouseX, 
    mouseY, 
    mouseVelocityX, 
    mouseVelocityY, 
    mousePressed, 
    interactionStrength,
    enableMouseEffects 
  } = useShaderStore();
  
  // Convert colors array to Three.js Color objects
  const colorsArray = useMemo(() => {
    if (props.colors && Array.isArray(props.colors)) {
      return props.colors.slice(0, 4).map(color => new THREE.Color(color));
    }
    return [
      new THREE.Color(props.colorFront || '#16537e'),
      new THREE.Color(props.colorBack || '#0f3460'),
      new THREE.Color('#4ecdc4'),
      new THREE.Color('#ffffff')
    ];
  }, [props.colors, props.colorFront, props.colorBack]);

  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.time = state.clock.elapsedTime;
      
      if (enableMouseEffects) {
        materialRef.current.mouseX = mouseX;
        materialRef.current.mouseY = mouseY;
        materialRef.current.mouseVelocityX = mouseVelocityX * 0.1;
        materialRef.current.mouseVelocityY = mouseVelocityY * 0.1;
        materialRef.current.mousePressed = mousePressed;
        materialRef.current.interactionStrength = interactionStrength;
      }
    }
  });

  return (
    <mesh ref={meshRef}>
      <planeGeometry args={[6, 6]} />
      <interactiveWavesMaterial
        ref={materialRef}
        colors={colorsArray}
        colorBack={new THREE.Color(props.colorBack || '#0f3460')}
        colorFront={new THREE.Color(props.colorFront || '#16537e')}
        amplitude={props.amplitude || 1.2}
        frequency={props.frequency || 2.0}
        speed={props.speed || 2.0}
        scale={props.scale || 1.0}
        direction={props.direction || 1.0}
        cornerRadius={props.cornerRadius || 0.5}
        waveCount={props.waveCount || 5}
        resolution={[window.innerWidth, window.innerHeight]}
        transparent
      />
    </mesh>
  );
}