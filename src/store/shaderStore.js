import { create } from 'zustand';

export const useShaderStore = create((set, get) => ({
  // Current shader type
  currentShader: 'mesh',
  
  // Available shader categories
  categories: {
    basic: ['mesh', 'dots'],
    patterns: ['spiral', 'swirl', 'warp', 'waves'],
    noise: ['perlin-noise', 'simplex-noise', 'neuro-noise'],
    fluids: ['metaballs', 'liquid-metal', 'water', 'smoke-ring'],
    effects: ['god-rays', 'dithering', 'grain-gradient', 'fluted-glass'],
    cosmic: ['nebula-cloud', 'galaxy-spiral', 'supernova-blast', 'stellar-nursery', 'cosmic-dust', 'plasma-storm'],
    ui: ['pulsing-border', 'color-panels'],
    voronoi: ['voronoi'],
    'digital-mesh': ['digital-wave', 'particle-field', 'data-stream', 'network-blueprint']
  },
  
  // Global animation controls
  time: 0,
  speed: 1.0,
  isPaused: false,
  
  // Zoom and pan controls
  zoom: 1.0,
  panX: 0,
  panY: 0,
  minZoom: 0.1,
  maxZoom: 5.0,
  
  // Mouse interaction controls
  mouseX: 0,
  mouseY: 0,
  mouseVelocityX: 0,
  mouseVelocityY: 0,
  mousePressed: false,
  interactionStrength: 1.0,
  enableMouseEffects: true,
  
  // Shader-specific parameters
  parameters: {
    // Basic shaders
    mesh: {
      colors: ['#5100ff', '#00ff80', '#ffcc00', '#ea00ff'],
      distortion: 1.0,
      swirl: 0.8,
      speed: 0.2
    },
    
    dots: {
      colors: ['#d2822d', '#0c3b7e', '#b31a57', '#37a066'],
      colorBack: '#000000',
      scale: 0.3
    },
    
    // Pattern shaders
    spiral: {
      colorBack: '#001429',
      colorFront: '#79D1FF',
      density: 1,
      distortion: 0,
      strokeWidth: 0.5,
      speed: 1,
      scale: 1.3
    },
    
    swirl: {
      colors: ['#1a2b4d', '#b3e6d9', '#4ecdc4', '#45b7d1'],
      colorBack: '#1a2b4d',
      colorFront: '#b3e6d9',
      density: 0.2,
      distortion: 0,
      strokeWidth: 0.5,
      speed: 1,
      scale: 0.45
    },
    
    warp: {
      colors: ['#1a1a2e', '#16213e', '#4ecdc4', '#45b7d1'],
      colorBack: '#1a1a2e',
      colorFront: '#16213e',
      colorMid: '#4ecdc4',
      colorAccent: '#45b7d1',
      strength: 0.5,
      frequency: 1.0,
      speed: 1,
      scale: 1
    },
    
    waves: {
      colors: ['#0f3460', '#16537e', '#4ecdc4', '#45b7d1'],
      colorBack: '#0f3460',
      colorFront: '#16537e',
      amplitude: 1.2,
      frequency: 2.0,
      speed: 2.0,
      scale: 1,
      time: 0,
      direction: 1,
      cornerRadius: 0.5,
      waveCount: 5
    },
    
    // Noise shaders
    'perlin-noise': {
      colorBack: '#1a1a2e',
      colorFront: '#eee2dc',
      scale: 1,
      speed: 1,
      density: 0.5,
      opacity: 1
    },
    
    'simplex-noise': {
      colors: ['#4449CF', '#FFD1E0', '#F94446', '#FFD36B', '#FFFFFF'],
      stepsPerColor: 3,
      softness: 0,
      scale: 1,
      speed: 0.5
    },
    
    'neuro-noise': {
      colorBack: '#1a1a2e',
      colorFront: '#ff6b6b',
      scale: 1,
      speed: 1,
      density: 0.5,
      opacity: 1
    },
    
    // Fluid shaders
    metaballs: {
      colors: ['#ff6b6b', '#4ecdc4', '#45b7d1', '#f9ca24'],
      colorBack: '#1a1a2e',
      colorFront: '#ff6b6b',
      colorCore: '#ffffff',
      colorBlend: '#ff9f9f',
      scale: 1,
      speed: 1,
      radius: 0.5,
      smoothness: 0.1
    },
    
    'liquid-metal': {
      colors: ['#c0c0c0', '#808080', '#e6e6e6', '#b0b0b0'],
      colorBack: '#1a1a2e',
      colorFront: '#c0c0c0',
      colorHighlight: '#ffffff',
      colorShadow: '#404040',
      scale: 1,
      speed: 1,
      viscosity: 0.5,
      reflection: 0.8
    },
    
    water: {
      colorBack: '#132a3a',
      highlightColor: '#ffffff',
      scale: 0.9,
      speed: 1,
      highlights: 0.07,
      layering: 0.5,
      edges: 0.8,
      waves: 0.3,
      caustic: 0.1,
      effectScale: 1
    },
    
    'smoke-ring': {
      colorBack: '#1a1a2e',
      colorFront: '#666666',
      scale: 1,
      speed: 1,
      density: 0.5,
      dispersion: 0.3
    },
    
    // Effect shaders
    'god-rays': {
      colors: ['#ffdd44', '#ff8844', '#ff4444', '#ffaa22', '#ffffff'],
      colorBack: '#1a1a2e',
      colorFront: '#ffdd44',
      colorMid: '#ff8844',
      colorAccent: '#ff4444',
      colorGlow: '#ffaa22',
      colorHighlight: '#ffffff',
      scale: 1,
      speed: 1,
      intensity: 0.8,
      rays: 12,
      rotation: 0,
      originX: 0.5,
      originY: 0.2,
      spread: 1.0,
      falloff: 1.0
    },
    
    dithering: {
      colorBack: '#000000',
      colorFront: '#ffffff',
      scale: 1,
      ditherSize: 4,
      contrast: 1
    },
    
    'grain-gradient': {
      colors: ['#ff6b6b', '#4ecdc4', '#45b7d1', '#f9ca24', '#1a1a2e'],
      colorBack: '#1a1a2e',
      colorFront: '#ff6b6b',
      colorMid: '#4ecdc4',
      colorAccent: '#45b7d1',
      colorHighlight: '#f9ca24',
      scale: 1,
      grainSize: 0.5,
      intensity: 0.3
    },
    
    'fluted-glass': {
      count: 80,
      angle: 0,
      distortion: 0.5,
      blur: 3,
      scale: 1,
      speed: 0
    },
    
    // UI shaders
    'pulsing-border': {
      colors: ['#ff6b6b', '#4ecdc4', '#45b7d1', '#f9ca24'],
      colorBack: '#1a1a2e',
      colorFront: '#ff6b6b',
      scale: 1,
      speed: 1,
      thickness: 0.05,
      pulse: 0.5
    },
    
    'color-panels': {
      colors: ['#ff6b6b', '#4ecdc4', '#45b7d1', '#f9ca24'],
      scale: 1,
      speed: 1,
      panelSize: 0.25
    },
    
    // Voronoi
    voronoi: {
      colors: ['#ff6b6b', '#4ecdc4', '#45b7d1', '#f9ca24'],
      colorBack: '#1a1a2e',
      colorFront: '#ff6b6b',
      scale: 1,
      speed: 1,
      cellSize: 0.1,
      randomness: 0.5
    },
    
    // Cosmic shaders
    'nebula-cloud': {
      colors: ['#ff0040', '#ff4080', '#8040ff', '#4080ff', '#40ffff'],
      colorBack: '#000510',
      density: 0.7,
      turbulence: 1.2,
      brightness: 0.8,
      contrast: 1.5,
      scale: 1,
      speed: 0.3,
      flow: 0.5,
      layers: 3
    },
    
    'galaxy-spiral': {
      colors: ['#ffff80', '#ff8040', '#ff4080', '#8040ff', '#4080ff'],
      colorBack: '#000000',
      colorCore: '#ffffff',
      armCount: 4,
      armWidth: 0.3,
      armCurve: 1.8,
      rotation: 0.2,
      diskSize: 0.8,
      coreSize: 0.1,
      starDensity: 0.6,
      scale: 1,
      speed: 0.1
    },
    
    'supernova-blast': {
      colors: ['#ffffff', '#ffff80', '#ff8040', '#ff4040', '#ff0040'],
      colorBack: '#000000',
      colorShockwave: '#4080ff',
      intensity: 1.5,
      expansion: 0.7,
      shockwaveWidth: 0.2,
      particleDensity: 0.8,
      energyPulse: 1.0,
      heat: 1.2,
      scale: 1,
      speed: 0.5,
      radius: 0.4
    },
    
    'stellar-nursery': {
      colors: ['#ff4080', '#ff8040', '#ffff80', '#80ff40', '#4080ff'],
      colorBack: '#000510',
      colorDust: '#804020',
      starFormationRate: 0.6,
      dustDensity: 0.5,
      gasTemperature: 0.8,
      magneticField: 0.4,
      brightness: 1.0,
      turbulence: 0.9,
      scale: 1,
      speed: 0.2,
      compression: 0.7
    },
    
    'cosmic-dust': {
      colors: ['#804020', '#ff8040', '#ffff80', '#ff4080'],
      colorBack: '#000000',
      particleSize: 0.3,
      density: 0.7,
      drift: 0.4,
      illumination: 0.6,
      scattering: 0.8,
      clumping: 0.5,
      scale: 1,
      speed: 0.1,
      windSpeed: 0.3,
      opacity: 0.7
    },
    
    'plasma-storm': {
      colors: ['#ff0080', '#ff4040', '#ffff40', '#40ff80', '#4040ff'],
      colorBack: '#000020',
      colorLightning: '#ffffff',
      electricIntensity: 1.3,
      magneticStrength: 0.9,
      plasmaDensity: 0.8,
      temperature: 1.5,
      turbulence: 1.4,
      dischargeProbability: 0.6,
      scale: 1,
      speed: 0.7,
      chaos: 1.0
    },

    // Digital mesh shaders
    'digital-wave': {
      colors: ['#4ecdc4', '#ff6b6b', '#1a2b4d'],
      meshColor: '#4ecdc4',
      waveColor: '#ff6b6b',
      backgroundColor: '#1a2b4d',
      meshDensity: 20.0,
      waveIntensity: 0.8,
      waveSpeed: 2.0,
      glowStrength: 1.5,
      scale: 1,
      speed: 1
    },

    'particle-field': {
      colors: ['#4080ff', '#8040ff', '#0a0a1a'],
      particleColor: '#4080ff',
      networkColor: '#8040ff',
      backgroundColor: '#0a0a1a',
      particleDensity: 1.0,
      particleSize: 0.015,
      networkStrength: 1.0,
      depthFactor: 0.7,
      bokehIntensity: 0.3,
      scale: 1,
      speed: 1
    },

    'data-stream': {
      colors: ['#00ffff', '#0080ff', '#000020'],
      digitColor: '#00ffff',
      gridColor: '#0080ff',
      backgroundColor: '#000020',
      perspectiveStrength: 0.8,
      digitDensity: 1.0,
      streamSpeed: 2.0,
      glowIntensity: 1.5,
      digitSize: 1.0,
      scale: 1,
      speed: 1
    },

    'network-blueprint': {
      colors: ['#00ffff', '#40a0ff', '#80c0ff', '#000010'],
      primaryColor: '#00ffff',
      secondaryColor: '#40a0ff',
      accentColor: '#80c0ff',
      backgroundColor: '#000010',
      complexity: 1.0,
      layerCount: 7.0,
      dataFlowSpeed: 1.5,
      nodeIntensity: 1.0,
      connectionDensity: 1.0,
      scale: 1,
      speed: 1
    }
  },
  
  // Presets for each shader
  presets: {
    mesh: {
      classic: { colors: ['#5100ff', '#00ff80', '#ffcc00', '#ea00ff'], distortion: 1.0, swirl: 0.8 },
      ocean: { colors: ['#0066ff', '#00ccff', '#66ffcc', '#ffffff'], distortion: 1.5, swirl: 1.2 },
      sunset: { colors: ['#ff4500', '#ff6347', '#ffa500', '#ffff00'], distortion: 0.8, swirl: 0.6 },
      neon: { colors: ['#ff0080', '#8000ff', '#0080ff', '#00ff80'], distortion: 2.0, swirl: 1.5 }
    },
    mandelbrot: {
      classic: { zoom: 1.0, centerX: -0.5, centerY: 0.0, colorScheme: 'rainbow' },
      seahorse: { zoom: 100, centerX: -0.75, centerY: 0.1, colorScheme: 'fire' },
      elephant: { zoom: 2000, centerX: 0.25, centerY: 0.0, colorScheme: 'ice' },
      lightning: { zoom: 50, centerX: -1.25, centerY: 0.0, colorScheme: 'electric' }
    },
    'nebula-cloud': {
      crab: { colors: ['#ff4040', '#ff8040', '#ffff80'], density: 0.9, turbulence: 1.5, brightness: 1.2 },
      horsehead: { colors: ['#804020', '#ff8040', '#ffff80'], density: 0.6, turbulence: 0.8, brightness: 0.7 },
      orion: { colors: ['#ff0040', '#ff4080', '#8040ff'], density: 0.8, turbulence: 1.0, brightness: 1.0 },
      rosette: { colors: ['#ff0080', '#ff4040', '#ffff40'], density: 0.7, turbulence: 1.3, brightness: 0.9 }
    },
    'galaxy-spiral': {
      milkyway: { armCount: 4, armCurve: 1.8, rotation: 0.2, starDensity: 0.6 },
      andromeda: { armCount: 2, armCurve: 2.2, rotation: 0.1, starDensity: 0.8 },
      whirlpool: { armCount: 2, armCurve: 1.5, rotation: 0.3, starDensity: 0.7 },
      pinwheel: { armCount: 5, armCurve: 1.2, rotation: 0.4, starDensity: 0.5 }
    },
    'supernova-blast': {
      typeIa: { intensity: 1.8, expansion: 0.9, heat: 1.5, energyPulse: 1.2 },
      typeII: { intensity: 1.2, expansion: 0.6, heat: 1.0, energyPulse: 0.8 },
      hypernova: { intensity: 2.0, expansion: 1.0, heat: 2.0, energyPulse: 1.5 },
      kilonova: { intensity: 1.0, expansion: 0.5, heat: 0.8, energyPulse: 0.6 }
    }
  },
  
  // Actions
  setShader: (shader) => set({ currentShader: shader }),
  
  setParameter: (key, value) => set((state) => ({
    parameters: {
      ...state.parameters,
      [state.currentShader]: {
        ...state.parameters[state.currentShader],
        [key]: value
      }
    }
  })),
  
  setParameters: (params) => set((state) => ({
    parameters: {
      ...state.parameters,
      [state.currentShader]: {
        ...state.parameters[state.currentShader],
        ...params
      }
    }
  })),
  
  applyPreset: (presetName) => {
    const state = get();
    const preset = state.presets[state.currentShader]?.[presetName];
    if (preset) {
      state.setParameters(preset);
    }
  },
  
  setTime: (time) => set({ time }),
  setSpeed: (speed) => set({ speed }),
  togglePause: () => set((state) => ({ isPaused: !state.isPaused })),
  
  // Zoom and pan actions
  setZoom: (zoom) => set((state) => ({ 
    zoom: Math.max(state.minZoom, Math.min(state.maxZoom, zoom)) 
  })),
  setPan: (panX, panY) => set({ panX, panY }),
  resetView: () => set({ zoom: 1.0, panX: 0, panY: 0 }),
  zoomIn: () => set((state) => ({ 
    zoom: Math.min(state.maxZoom, state.zoom * 1.2) 
  })),
  zoomOut: () => set((state) => ({ 
    zoom: Math.max(state.minZoom, state.zoom / 1.2) 
  })),
  
  // Mouse interaction actions
  setMousePosition: (x, y) => set((state) => {
    const deltaX = x - state.mouseX;
    const deltaY = y - state.mouseY;
    return {
      mouseX: x,
      mouseY: y,
      mouseVelocityX: deltaX,
      mouseVelocityY: deltaY
    };
  }),
  setMousePressed: (pressed) => set({ mousePressed: pressed }),
  setInteractionStrength: (strength) => set({ interactionStrength: Math.max(0, Math.min(2, strength)) }),
  toggleMouseEffects: () => set((state) => ({ enableMouseEffects: !state.enableMouseEffects })),
  
  randomizeColors: () => {
    const state = get();
    const currentParams = state.parameters[state.currentShader];
    
    // Generate random color in hex format
    const generateRandomColor = () => {
      const hue = Math.floor(Math.random() * 360);
      const saturation = Math.floor(Math.random() * 50) + 50;
      const lightness = Math.floor(Math.random() * 40) + 30;
      
      // Convert HSL to hex
      const hslToHex = (h, s, l) => {
        l /= 100;
        const a = s * Math.min(l, 1 - l) / 100;
        const f = n => {
          const k = (n + h / 30) % 12;
          const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
          return Math.round(255 * color).toString(16).padStart(2, '0');
        };
        return `#${f(0)}${f(8)}${f(4)}`;
      };
      
      return hslToHex(hue, saturation, lightness);
    };
    
    // Handle array of colors
    if (currentParams.colors) {
      const randomColors = Array.from({ length: currentParams.colors.length }, generateRandomColor);
      state.setParameter('colors', randomColors);
    }
    
    // Handle individual color parameters
    Object.keys(currentParams).forEach(key => {
      if ((key.includes('color') || key.includes('Color')) && typeof currentParams[key] === 'string') {
        state.setParameter(key, generateRandomColor());
      }
    });
  }
}));