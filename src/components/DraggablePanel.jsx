import React, { useRef, useState, useEffect } from 'react';

export default function DraggablePanel({ children, defaultPosition = { x: 20, y: 20 } }) {
  const panelRef = useRef(null);
  const [position, setPosition] = useState(defaultPosition);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [isMinimized, setIsMinimized] = useState(false);

  const handleMouseDown = (e) => {
    // Only drag from the title bar, not from minimize button
    if (e.target.closest('.controls-title') && !e.target.closest('.minimize-btn')) {
      setIsDragging(true);
      setDragStart({
        x: e.clientX - position.x,
        y: e.clientY - position.y
      });
      e.preventDefault();
    }
  };

  const toggleMinimize = (e) => {
    e.stopPropagation();
    setIsMinimized(!isMinimized);
  };

  const handleMouseMove = (e) => {
    if (isDragging) {
      const newX = e.clientX - dragStart.x;
      const newY = e.clientY - dragStart.y;
      
      // Keep panel within viewport bounds
      const panel = panelRef.current;
      if (panel) {
        const rect = panel.getBoundingClientRect();
        const maxX = window.innerWidth - rect.width;
        const maxY = window.innerHeight - rect.height;
        
        setPosition({
          x: Math.max(0, Math.min(newX, maxX)),
          y: Math.max(0, Math.min(newY, maxY))
        });
      }
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, dragStart]);

  return (
    <div
      ref={panelRef}
      className={`controls-panel ${isMinimized ? 'minimized' : ''}`}
      style={{
        position: 'fixed',
        top: `${position.y}px`,
        right: 'auto',
        left: `${position.x}px`,
        cursor: isDragging ? 'grabbing' : 'default',
        userSelect: isDragging ? 'none' : 'auto'
      }}
      onMouseDown={handleMouseDown}
    >
      {children && typeof children === 'object' && 'props' in children 
        ? React.cloneElement(children, { 
            isMinimized, 
            toggleMinimize,
            onToggleMinimize: toggleMinimize 
          })
        : children
      }
    </div>
  );
}