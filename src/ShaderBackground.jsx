import React, { useState, useEffect } from 'react';

const ShaderBackground = ({ 
  colors = ['#ff0080', '#8000ff', '#0080ff', '#00ff80'],
  speed = 0.5,
  complexity = 1.0,
  style = {}
}) => {
  const [time, setTime] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setTime(prev => prev + speed * 0.01);
    }, 16);

    return () => clearInterval(interval);
  }, [speed]);

  const generateGradient = () => {
    const angle = (time * 50) % 360;
    const animatedColors = colors.map((color, index) => {
      const hsl = hexToHsl(color);
      const newHue = (hsl.h + time * 10 + index * 90) % 360;
      return `hsl(${newHue}, ${hsl.s}%, ${hsl.l}%)`;
    });

    return {
      background: `linear-gradient(${angle}deg, ${animatedColors.join(', ')})`,
      ...style
    };
  };

  const hexToHsl = (hex) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    if (!result) return { h: 0, s: 50, l: 50 };

    let r = parseInt(result[1], 16) / 255;
    let g = parseInt(result[2], 16) / 255;
    let b = parseInt(result[3], 16) / 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h, s, l = (max + min) / 2;

    if (max === min) {
      h = s = 0;
    } else {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        case b: h = (r - g) / d + 4; break;
      }
      h /= 6;
    }

    return { h: h * 360, s: s * 100, l: l * 100 };
  };

  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        ...generateGradient(),
        filter: `blur(${2 - complexity}px) saturate(${1 + complexity * 0.5})`,
        transition: 'all 0.3s ease'
      }}
    />
  );
};

export default ShaderBackground;