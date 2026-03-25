import React, { useRef, useMemo } from 'react';
import { useFrame, extend } from '@react-three/fiber';
import { shaderMaterial } from '@react-three/drei';
import { useShaderStore } from '../../store/shaderStore';
import * as THREE from 'three';

const InteractiveSwirlMaterial = shaderMaterial(
  {
    time: 0,
    colors: [],
    colorBack: new THREE.Color('#1a2b4d'),
    colorFront: new THREE.Color('#b3e6d9'),
    density: 0.2,
    distortion: 0.0,
    strokeWidth: 0.5,
    speed: 1.0,
    scale: 0.45,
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
      
      // Mouse creates vertex warping
      vec2 mousePos = vec2((mouseX + 1.0) * 0.5, (-mouseY + 1.0) * 0.5);
      float distToMouse = distance(uv, mousePos);
      float warp = (1.0 - smoothstep(0.0, 0.6, distToMouse)) * interactionStrength * 0.2;
      
      // Create swirling vertex displacement
      float angle = atan(uv.y - mousePos.y, uv.x - mousePos.x) + time + warp * 5.0;
      pos.z += sin(angle * 8.0) * warp;
      
      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
  `,
  // Fragment shader
  `
    uniform float time;
    uniform vec3 colors[4];
    uniform vec3 colorBack;
    uniform vec3 colorFront;
    uniform float density;
    uniform float distortion;
    uniform float strokeWidth;
    uniform float speed;
    uniform float scale;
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
      
      // Calculate distance and angle to mouse
      float distToMouse = distance(uv, mousePos);
      float angleToMouse = atan(uv.y - mousePos.y, uv.x - mousePos.x);
      
      // Mouse influence on swirl parameters
      float mouseInfluence = (1.0 - smoothstep(0.0, 1.0, distToMouse)) * interactionStrength;
      float dynamicDensity = density + mouseInfluence * 2.0;
      float dynamicSpeed = speed + mouseInfluence * 3.0;
      
      // Create multiple swirl centers - one following mouse, others fixed
      vec2 center1 = mousePos;
      vec2 center2 = vec2(0.3, 0.7);
      vec2 center3 = vec2(0.7, 0.3);
      
      float swirl = 0.0;
      
      // Main swirl at mouse position
      float dist1 = distance(uv, center1);
      float angle1 = atan(uv.y - center1.y, uv.x - center1.x);
      float spiral1 = sin(angle1 * 8.0 + dist1 * 15.0 * dynamicDensity - time * dynamicSpeed * 2.0);
      swirl += spiral1 * (1.0 - smoothstep(0.0, 0.8, dist1)) * (1.0 + mouseInfluence * 2.0);
      
      // Secondary swirls with mouse velocity influence
      float dist2 = distance(uv, center2);
      float angle2 = atan(uv.y - center2.y, uv.x - center2.x) + mouseVelocityX * 0.5;
      float spiral2 = sin(angle2 * 6.0 + dist2 * 12.0 * dynamicDensity - time * dynamicSpeed * 1.5);
      swirl += spiral2 * (1.0 - smoothstep(0.0, 0.6, dist2)) * 0.7;
      
      float dist3 = distance(uv, center3);
      float angle3 = atan(uv.y - center3.y, uv.x - center3.x) - mouseVelocityY * 0.5;
      float spiral3 = sin(angle3 * 4.0 + dist3 * 10.0 * dynamicDensity - time * dynamicSpeed);
      swirl += spiral3 * (1.0 - smoothstep(0.0, 0.4, dist3)) * 0.5;
      
      // Mouse creates additional swirling patterns
      if (length(vec2(mouseVelocityX, mouseVelocityY)) > 0.01) {
        float velocityAngle = atan(mouseVelocityY, mouseVelocityX);
        float trailSwirl = sin((angleToMouse - velocityAngle) * 12.0 + distToMouse * 20.0 - time * 4.0);
        swirl += trailSwirl * mouseInfluence * 0.8;
      }
      
      // Color mixing based on swirl intensity
      vec3 swirlColor = mix(colorBack, colorFront, smoothstep(-1.0, 1.0, swirl));
      
      // Add mouse-reactive color highlights
      if (mouseInfluence > 0.1) {
        vec3 accentColor = colors.length > 2 ? colors[2] : vec3(0.3, 0.9, 0.8);
        swirlColor = mix(swirlColor, accentColor, mouseInfluence * 0.5 * smoothstep(-0.5, 0.5, swirl));
      }
      
      // Mouse press creates bright spiraling bursts
      if (mousePressed) {
        float burstPattern = sin(angleToMouse * 16.0 + distToMouse * 25.0 - time * 8.0);
        float burst = exp(-distToMouse * 4.0) * burstPattern * interactionStrength;
        vec3 burstColor = colors.length > 3 ? colors[3] : vec3(1.0, 1.0, 1.0);
        swirlColor = mix(swirlColor, burstColor, burst * 0.7);
      }
      
      gl_FragColor = vec4(swirlColor, 1.0);
    }
  `
);

extend({ InteractiveSwirlMaterial });

export default function InteractiveSwirl(props) {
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
      new THREE.Color(props.colorFront || '#b3e6d9'),
      new THREE.Color(props.colorBack || '#1a2b4d'),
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
        materialRef.current.mouseVelocityX = mouseVelocityX * 0.05;
        materialRef.current.mouseVelocityY = mouseVelocityY * 0.05;
        materialRef.current.mousePressed = mousePressed;
        materialRef.current.interactionStrength = interactionStrength;
      }
    }
  });

  return (
    <mesh ref={meshRef}>
      <planeGeometry args={[6, 6]} />
      <interactiveSwirlMaterial
        ref={materialRef}
        colors={colorsArray}
        colorBack={new THREE.Color(props.colorBack || '#1a2b4d')}
        colorFront={new THREE.Color(props.colorFront || '#b3e6d9')}
        density={props.density || 0.2}
        distortion={props.distortion || 0.0}
        strokeWidth={props.strokeWidth || 0.5}
        speed={props.speed || 1.0}
        scale={props.scale || 0.45}
        resolution={[window.innerWidth, window.innerHeight]}
        transparent
      />
    </mesh>
  );
}