import React, { useRef, useEffect } from 'react';
import { useShaderStore } from '../store/shaderStore';

export default function GestureControls({ children }) {
  const containerRef = useRef();
  const { 
    zoom, 
    panX, 
    panY, 
    setPan, 
    resetView 
  } = useShaderStore();

  // Touch gesture state
  const gestureState = useRef({
    isPointerDown: false,
    isPanning: false,
    startPan: { x: 0, y: 0 },
    lastPosition: { x: 0, y: 0 }
  });

  // Handle touch start
  const handleTouchStart = (e) => {
    e.preventDefault();
    const touches = Array.from(e.touches);
    const state = gestureState.current;

    if (touches.length === 1) {
      // Single touch - start panning
      state.isPanning = true;
      state.startPan = { x: panX, y: panY };
      state.lastPosition = { x: touches[0].clientX, y: touches[0].clientY };
    }
  };

  // Handle touch move
  const handleTouchMove = (e) => {
    e.preventDefault();
    const touches = Array.from(e.touches);
    const state = gestureState.current;

    if (touches.length === 1 && state.isPanning) {
      // Single finger panning
      const currentPosition = { x: touches[0].clientX, y: touches[0].clientY };
      const deltaX = currentPosition.x - state.lastPosition.x;
      const deltaY = currentPosition.y - state.lastPosition.y;
      
      setPan(
        state.startPan.x + deltaX * 0.5,
        state.startPan.y + deltaY * 0.5
      );
    }
  };

  // Handle touch end
  const handleTouchEnd = (e) => {
    e.preventDefault();
    const state = gestureState.current;

    if (e.touches.length === 0) {
      // All touches ended
      state.isPanning = false;
    }
  };

  // Handle mouse events
  const handleMouseDown = (e) => {
    if (e.button === 2) { // Right click
      e.preventDefault();
      const state = gestureState.current;
      state.isPanning = true;
      state.isPointerDown = true;
      state.startPan = { x: panX, y: panY };
      state.lastPosition = { x: e.clientX, y: e.clientY };
    }
  };

  const handleMouseMove = (e) => {
    const state = gestureState.current;
    if (state.isPanning && state.isPointerDown) {
      e.preventDefault();
      const deltaX = e.clientX - state.lastPosition.x;
      const deltaY = e.clientY - state.lastPosition.y;
      
      setPan(
        state.startPan.x + deltaX * 0.5,
        state.startPan.y + deltaY * 0.5
      );
    }
  };

  const handleMouseUp = (e) => {
    const state = gestureState.current;
    if (e.button === 2) {
      state.isPanning = false;
      state.isPointerDown = false;
    }
  };

  // Handle double tap to reset
  const handleDoubleClick = (e) => {
    e.preventDefault();
    resetView();
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Prevent context menu on right click
    const preventContextMenu = (e) => e.preventDefault();
    
    // Add event listeners
    container.addEventListener('touchstart', handleTouchStart, { passive: false });
    container.addEventListener('touchmove', handleTouchMove, { passive: false });
    container.addEventListener('touchend', handleTouchEnd, { passive: false });
    container.addEventListener('mousedown', handleMouseDown);
    container.addEventListener('mousemove', handleMouseMove);
    container.addEventListener('mouseup', handleMouseUp);
    container.addEventListener('dblclick', handleDoubleClick);
    container.addEventListener('contextmenu', preventContextMenu);

    // Global mouse events for when dragging outside container
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      container.removeEventListener('touchstart', handleTouchStart);
      container.removeEventListener('touchmove', handleTouchMove);
      container.removeEventListener('touchend', handleTouchEnd);
      container.removeEventListener('mousedown', handleMouseDown);
      container.removeEventListener('mousemove', handleMouseMove);
      container.removeEventListener('mouseup', handleMouseUp);
      container.removeEventListener('dblclick', handleDoubleClick);
      container.removeEventListener('contextmenu', preventContextMenu);
      
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [panX, panY, setPan, resetView]);

  return (
    <div
      ref={containerRef}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        cursor: gestureState.current.isPanning ? 'grabbing' : 'grab',
        touchAction: 'none', // Disable default touch behaviors
        userSelect: 'none'
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          width: `${zoom * 100}vw`,
          height: `${zoom * 100}vh`,
          transform: `translate(-50%, -50%) translate(${panX}px, ${panY}px)`,
          transition: gestureState.current.isPanning 
            ? 'none' 
            : 'transform 0.2s ease-out'
        }}
      >
        {children}
      </div>
    </div>
  );
}