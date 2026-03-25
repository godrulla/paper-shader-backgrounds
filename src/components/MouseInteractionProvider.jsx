import React, { useRef, useEffect } from 'react';
import { useShaderStore } from '../store/shaderStore';

export default function MouseInteractionProvider({ children }) {
  const containerRef = useRef(null);
  const { 
    setMousePosition, 
    setMousePressed, 
    enableMouseEffects 
  } = useShaderStore();
  
  // Smooth interpolation state
  const smoothMouse = useRef({ x: 0, y: 0 });
  const targetMouse = useRef({ x: 0, y: 0 });
  const animationFrame = useRef(null);

  // Convert screen coordinates to normalized coordinates (-1 to 1)
  const normalizeCoordinates = (clientX, clientY) => {
    if (!containerRef.current) return { x: 0, y: 0 };
    
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * 2 - 1;
    const y = -((clientY - rect.top) / rect.height) * 2 + 1; // Flip Y for WebGL
    
    return { x, y };
  };

  // Smooth mouse interpolation animation
  const updateSmoothMouse = () => {
    const lerp = (start, end, factor) => start + (end - start) * factor;
    const lerpFactor = 0.1; // Adjust for smoothness (0.05 = very smooth, 0.2 = responsive)
    
    smoothMouse.current.x = lerp(smoothMouse.current.x, targetMouse.current.x, lerpFactor);
    smoothMouse.current.y = lerp(smoothMouse.current.y, targetMouse.current.y, lerpFactor);
    
    // Update store with smooth values
    setMousePosition(smoothMouse.current.x, smoothMouse.current.y);
    
    animationFrame.current = requestAnimationFrame(updateSmoothMouse);
  };

  // Mouse event handlers
  const handleMouseMove = (e) => {
    if (!enableMouseEffects) return;
    
    const normalized = normalizeCoordinates(e.clientX, e.clientY);
    targetMouse.current = normalized;
  };

  const handleMouseDown = (e) => {
    if (!enableMouseEffects) return;
    setMousePressed(true);
  };

  const handleMouseUp = (e) => {
    if (!enableMouseEffects) return;
    setMousePressed(false);
  };

  const handleMouseLeave = () => {
    if (!enableMouseEffects) return;
    // Smoothly move to center when mouse leaves
    targetMouse.current = { x: 0, y: 0 };
  };

  // Touch event handlers for mobile
  const handleTouchMove = (e) => {
    if (!enableMouseEffects || e.touches.length === 0) return;
    
    const touch = e.touches[0];
    const normalized = normalizeCoordinates(touch.clientX, touch.clientY);
    targetMouse.current = normalized;
  };

  const handleTouchStart = (e) => {
    if (!enableMouseEffects) return;
    setMousePressed(true);
    
    if (e.touches.length > 0) {
      const touch = e.touches[0];
      const normalized = normalizeCoordinates(touch.clientX, touch.clientY);
      targetMouse.current = normalized;
    }
  };

  const handleTouchEnd = () => {
    if (!enableMouseEffects) return;
    setMousePressed(false);
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Start smooth animation loop
    animationFrame.current = requestAnimationFrame(updateSmoothMouse);

    // Add event listeners
    container.addEventListener('mousemove', handleMouseMove, { passive: true });
    container.addEventListener('mousedown', handleMouseDown);
    container.addEventListener('mouseup', handleMouseUp);
    container.addEventListener('mouseleave', handleMouseLeave);
    
    // Touch events
    container.addEventListener('touchmove', handleTouchMove, { passive: true });
    container.addEventListener('touchstart', handleTouchStart, { passive: true });
    container.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      // Cancel animation loop
      if (animationFrame.current) {
        cancelAnimationFrame(animationFrame.current);
      }

      // Remove event listeners
      container.removeEventListener('mousemove', handleMouseMove);
      container.removeEventListener('mousedown', handleMouseDown);
      container.removeEventListener('mouseup', handleMouseUp);
      container.removeEventListener('mouseleave', handleMouseLeave);
      
      container.removeEventListener('touchmove', handleTouchMove);
      container.removeEventListener('touchstart', handleTouchStart);
      container.removeEventListener('touchend', handleTouchEnd);
    };
  }, [enableMouseEffects, setMousePosition, setMousePressed]);

  return (
    <div 
      ref={containerRef}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'auto'
      }}
    >
      {children}
    </div>
  );
}