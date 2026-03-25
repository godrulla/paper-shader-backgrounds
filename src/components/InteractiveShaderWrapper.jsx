import React, { useRef, useEffect } from 'react';
import { useShaderStore } from '../store/shaderStore';

// Wrapper component that adds mouse interaction uniforms to Paper Design shaders
export default function InteractiveShaderWrapper({ 
  children, 
  enableRipples = true,
  enableDistortion = true,
  rippleStrength = 1.0,
  distortionStrength = 0.5 
}) {
  const wrapperRef = useRef(null);
  const { mouseX, mouseY, mousePressed, interactionStrength, enableMouseEffects } = useShaderStore();

  useEffect(() => {
    if (!enableMouseEffects) return;
    
    const element = wrapperRef.current;
    if (!element) return;

    // Find the Paper Design shader element (usually a canvas or div)
    const shaderElement = element.querySelector('canvas, div[data-shader]');
    if (!shaderElement) return;

    // Apply CSS transforms or filters based on mouse position
    const mouseInfluence = interactionStrength;
    
    if (enableDistortion) {
      // Create CSS distortion effects
      const distortX = mouseX * distortionStrength * mouseInfluence;
      const distortY = mouseY * distortionStrength * mouseInfluence;
      
      shaderElement.style.transform = `
        perspective(1000px) 
        rotateX(${distortY * 2}deg) 
        rotateY(${distortX * 2}deg)
        translateZ(${mousePressed ? -20 : 0}px)
      `;
    }

    if (enableRipples && mousePressed) {
      // Add ripple effect overlay when mouse is pressed
      const ripple = document.createElement('div');
      ripple.style.cssText = `
        position: absolute;
        pointer-events: none;
        left: ${(mouseX + 1) * 50}%;
        top: ${(-mouseY + 1) * 50}%;
        width: 0;
        height: 0;
        border-radius: 50%;
        background: radial-gradient(circle, rgba(255,255,255,0.3) 0%, transparent 70%);
        animation: ripple-expand 0.6s ease-out;
        transform: translate(-50%, -50%);
        z-index: 1;
      `;
      
      element.appendChild(ripple);
      
      // Remove ripple after animation
      setTimeout(() => {
        if (ripple.parentNode) {
          ripple.parentNode.removeChild(ripple);
        }
      }, 600);
    }

  }, [mouseX, mouseY, mousePressed, interactionStrength, enableMouseEffects, enableRipples, enableDistortion, rippleStrength, distortionStrength]);

  // Add ripple animation styles to document head if not already present
  useEffect(() => {
    const styleId = 'ripple-animation-styles';
    if (!document.getElementById(styleId)) {
      const style = document.createElement('style');
      style.id = styleId;
      style.textContent = `
        @keyframes ripple-expand {
          0% {
            width: 0;
            height: 0;
            opacity: 1;
          }
          100% {
            width: 200px;
            height: 200px;
            opacity: 0;
          }
        }
      `;
      document.head.appendChild(style);
    }
  }, []);

  return (
    <div 
      ref={wrapperRef}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden'
      }}
    >
      {children}
    </div>
  );
}