import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { useShaderStore } from './store/shaderStore';
import { generateHTMLTemplate, generateLLMInstructions, exportConfiguration } from './utils/exportUtils';
import GestureControls from './components/GestureControls';
import DraggablePanel from './components/DraggablePanel';
import MouseInteractionProvider from './components/MouseInteractionProvider';
import { 
  MeshGradient, 
  DotOrbit, 
  Spiral,
  PerlinNoise,
  SimplexNoise,
  Metaballs,
  Waves,
  Voronoi,
  Warp,
  GodRays,
  Swirl,
  SmokeRing,
  NeuroNoise,
  Dithering,
  GrainGradient,
  LiquidMetal,
  PulsingBorder,
  ColorPanels,
  FlutedGlass,
  Water
} from '@paper-design/shaders-react';

// Import custom cosmic shaders
import NebulaCloud from './shaders/cosmic/NebulaCloud';
import GalaxySpiral from './shaders/cosmic/GalaxySpiral';
import SupernovaBlast from './shaders/cosmic/SupernovaBlast';
import StellarNursery from './shaders/cosmic/StellarNursery';
import CosmicDust from './shaders/cosmic/CosmicDust';
import PlasmaStorm from './shaders/cosmic/PlasmaStorm';

// Import interactive shaders
import InteractiveWaves from './shaders/interactive/InteractiveWaves';
import InteractiveSwirl from './shaders/interactive/InteractiveSwirl';
import InteractiveShaderWrapper from './components/InteractiveShaderWrapper';

// Import digital mesh shaders
import DigitalWave from './shaders/digital/DigitalWave';
import ParticleField from './shaders/digital/ParticleField';
import DataStream from './shaders/digital/DataStream';
import NetworkBlueprint from './shaders/digital/NetworkBlueprint';

// Shader component map
const SHADER_COMPONENTS = {
  // Basic shaders
  'mesh': ({ colors, distortion, swirl, speed }) => (
    <MeshGradient
      colors={colors}
      distortion={distortion}
      swirl={swirl}
      speed={speed}
      style={{ width: '100vw', height: '100vh' }}
    />
  ),
  'dots': ({ colors, colorBack, scale }) => (
    <DotOrbit
      colors={colors}
      colorBack={colorBack}
      scale={scale}
      style={{ width: '100vw', height: '100vh' }}
    />
  ),
  
  // Pattern shaders
  'spiral': ({ colorBack, colorFront, density, distortion, strokeWidth, speed, scale }) => (
    <Spiral
      colorBack={colorBack}
      colorFront={colorFront}
      density={density}
      distortion={distortion}
      strokeWidth={strokeWidth}
      speed={speed}
      scale={scale}
      style={{ width: '100vw', height: '100vh' }}
    />
  ),
  'swirl': ({ colors, colorBack, colorFront, density, distortion, strokeWidth, speed, scale }) => (
    <InteractiveShaderWrapper enableRipples={false} enableDistortion={true} distortionStrength={0.3}>
      <div style={{ width: '100vw', height: '100vh' }}>
        <Canvas camera={{ position: [0, 0, 1], fov: 75 }}>
          <InteractiveSwirl
            colors={colors}
            colorBack={colorBack}
            colorFront={colorFront}
            density={density}
            distortion={distortion}
            strokeWidth={strokeWidth}
            speed={speed}
            scale={scale}
          />
        </Canvas>
      </div>
    </InteractiveShaderWrapper>
  ),
  'warp': ({ colors, colorBack, colorFront, colorMid, colorAccent, strength, frequency, speed, scale }) => (
    <Warp
      colors={colors}
      colorBack={colorBack}
      colorFront={colorFront}
      colorMid={colorMid}
      colorAccent={colorAccent}
      strength={strength}
      frequency={frequency}
      speed={speed}
      scale={scale}
      style={{ width: '100vw', height: '100vh' }}
    />
  ),
  'waves': ({ colors, colorBack, colorFront, amplitude, frequency, speed, scale, time, direction, cornerRadius, waveCount }) => (
    <InteractiveShaderWrapper enableRipples={true} enableDistortion={false}>
      <div style={{ width: '100vw', height: '100vh' }}>
        <Canvas camera={{ position: [0, 0, 1], fov: 75 }}>
          <InteractiveWaves
            colors={colors}
            colorBack={colorBack}
            colorFront={colorFront}
            amplitude={amplitude}
            frequency={frequency}
            speed={speed}
            scale={scale}
            time={time}
            direction={direction}
            cornerRadius={cornerRadius}
            waveCount={waveCount}
          />
        </Canvas>
      </div>
    </InteractiveShaderWrapper>
  ),
  
  // Noise shaders
  'perlin-noise': ({ colorBack, colorFront, scale, speed, density, opacity }) => (
    <PerlinNoise
      colorBack={colorBack}
      colorFront={colorFront}
      scale={scale}
      speed={speed}
      density={density}
      opacity={opacity}
      style={{ width: '100vw', height: '100vh' }}
    />
  ),
  'simplex-noise': ({ colors, stepsPerColor, softness, scale, speed }) => (
    <SimplexNoise
      colors={colors}
      stepsPerColor={stepsPerColor}
      softness={softness}
      scale={scale}
      speed={speed}
      style={{ width: '100vw', height: '100vh' }}
    />
  ),
  'neuro-noise': ({ colorBack, colorFront, scale, speed, density, opacity }) => (
    <NeuroNoise
      colorBack={colorBack}
      colorFront={colorFront}
      scale={scale}
      speed={speed}
      density={density}
      opacity={opacity}
      style={{ width: '100vw', height: '100vh' }}
    />
  ),
  
  // Fluid shaders
  'metaballs': ({ colors, colorBack, colorFront, colorCore, colorBlend, scale, speed, radius, smoothness }) => (
    <Metaballs
      colors={colors}
      colorBack={colorBack}
      colorFront={colorFront}
      colorCore={colorCore}
      colorBlend={colorBlend}
      scale={scale}
      speed={speed}
      radius={radius}
      smoothness={smoothness}
      style={{ width: '100vw', height: '100vh' }}
    />
  ),
  'liquid-metal': ({ colors, colorBack, colorFront, colorHighlight, colorShadow, scale, speed, viscosity, reflection }) => (
    <LiquidMetal
      colors={colors}
      colorBack={colorBack}
      colorFront={colorFront}
      colorHighlight={colorHighlight}
      colorShadow={colorShadow}
      scale={scale}
      speed={speed}
      viscosity={viscosity}
      reflection={reflection}
      style={{ width: '100vw', height: '100vh' }}
    />
  ),
  'water': ({ colorBack, highlightColor, scale, speed, highlights, layering, edges, waves, caustic, effectScale }) => (
    <Water
      image="data:image/svg+xml,%3Csvg width='100' height='100' xmlns='http://www.w3.org/2000/svg'%3E%3Crect width='100' height='100' fill='transparent'/%3E%3C/svg%3E"
      colorBack={colorBack}
      highlightColor={highlightColor}
      scale={scale}
      speed={speed}
      highlights={highlights}
      layering={layering}
      edges={edges}
      waves={waves}
      caustic={caustic}
      effectScale={effectScale}
      style={{ width: '100vw', height: '100vh' }}
    />
  ),
  'smoke-ring': ({ colorBack, colorFront, scale, speed, density, dispersion }) => (
    <SmokeRing
      colorBack={colorBack}
      colorFront={colorFront}
      scale={scale}
      speed={speed}
      density={density}
      dispersion={dispersion}
      style={{ width: '100vw', height: '100vh' }}
    />
  ),
  
  // Effect shaders
  'god-rays': ({ colors, colorBack, colorFront, colorMid, colorAccent, colorGlow, colorHighlight, scale, speed, intensity, rays, rotation, originX, originY, spread, falloff }) => (
    <GodRays
      colors={colors}
      colorBack={colorBack}
      colorFront={colorFront}
      colorMid={colorMid}
      colorAccent={colorAccent}
      colorGlow={colorGlow}
      colorHighlight={colorHighlight}
      scale={scale}
      speed={speed}
      intensity={intensity}
      rays={rays}
      rotation={rotation}
      originX={originX}
      originY={originY}
      spread={spread}
      falloff={falloff}
      style={{ width: '100vw', height: '100vh' }}
    />
  ),
  'dithering': ({ colorBack, colorFront, scale, ditherSize, contrast }) => (
    <Dithering
      colorBack={colorBack}
      colorFront={colorFront}
      scale={scale}
      ditherSize={ditherSize}
      contrast={contrast}
      style={{ width: '100vw', height: '100vh' }}
    />
  ),
  'grain-gradient': ({ colors, colorBack, colorFront, colorMid, colorAccent, colorHighlight, scale, grainSize, intensity }) => (
    <GrainGradient
      colors={colors}
      colorBack={colorBack}
      colorFront={colorFront}
      colorMid={colorMid}
      colorAccent={colorAccent}
      colorHighlight={colorHighlight}
      scale={scale}
      grainSize={grainSize}
      intensity={intensity}
      style={{ width: '100vw', height: '100vh' }}
    />
  ),
  'fluted-glass': ({ count, angle, distortion, blur, scale, speed }) => (
    <FlutedGlass
      image="data:image/svg+xml,%3Csvg width='100' height='100' xmlns='http://www.w3.org/2000/svg'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0%25' y1='0%25' x2='100%25' y2='100%25'%3E%3Cstop offset='0%25' style='stop-color:%23667eea'/%3E%3Cstop offset='100%25' style='stop-color:%23764ba2'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='100' height='100' fill='url(%23g)'/%3E%3C/svg%3E"
      count={count}
      angle={angle}
      distortion={distortion}
      blur={blur}
      scale={scale}
      speed={speed}
      style={{ width: '100vw', height: '100vh' }}
    />
  ),
  
  // UI shaders
  'pulsing-border': ({ colors, colorBack, colorFront, scale, speed, thickness, pulse }) => (
    <PulsingBorder
      colors={colors}
      colorBack={colorBack}
      colorFront={colorFront}
      scale={scale}
      speed={speed}
      thickness={thickness}
      pulse={pulse}
      style={{ width: '100vw', height: '100vh' }}
    />
  ),
  'color-panels': ({ colors, scale, speed, panelSize }) => (
    <ColorPanels
      colors={colors}
      scale={scale}
      speed={speed}
      panelSize={panelSize}
      style={{ width: '100vw', height: '100vh' }}
    />
  ),
  
  // Voronoi
  'voronoi': ({ colors, colorBack, colorFront, scale, speed, cellSize, randomness }) => (
    <Voronoi
      colors={colors}
      colorBack={colorBack}
      colorFront={colorFront}
      scale={scale}
      speed={speed}
      cellSize={cellSize}
      randomness={randomness}
      style={{ width: '100vw', height: '100vh' }}
    />
  ),
  
  // Cosmic shaders
  'nebula-cloud': ({ colors, colorBack, density, turbulence, brightness, contrast, scale, speed, flow, layers }) => (
    <div style={{ width: '100vw', height: '100vh' }}>
      <Canvas camera={{ position: [0, 0, 1], fov: 75 }}>
        <NebulaCloud
          colors={colors}
          colorBack={colorBack}
          density={density}
          turbulence={turbulence}
          brightness={brightness}
          contrast={contrast}
          scale={scale}
          speed={speed}
          flow={flow}
          layers={layers}
        />
      </Canvas>
    </div>
  ),
  
  'galaxy-spiral': ({ colors, colorBack, colorCore, armCount, armWidth, armCurve, rotation, diskSize, coreSize, starDensity, scale, speed }) => (
    <div style={{ width: '100vw', height: '100vh' }}>
      <Canvas camera={{ position: [0, 0, 1], fov: 75 }}>
        <GalaxySpiral
          colors={colors}
          colorBack={colorBack}
          colorCore={colorCore}
          armCount={armCount}
          armWidth={armWidth}
          armCurve={armCurve}
          rotation={rotation}
          diskSize={diskSize}
          coreSize={coreSize}
          starDensity={starDensity}
          scale={scale}
          speed={speed}
        />
      </Canvas>
    </div>
  ),
  
  'supernova-blast': ({ colors, colorBack, colorShockwave, intensity, expansion, shockwaveWidth, particleDensity, energyPulse, heat, scale, speed, radius }) => (
    <div style={{ width: '100vw', height: '100vh' }}>
      <Canvas camera={{ position: [0, 0, 1], fov: 75 }}>
        <SupernovaBlast
          colors={colors}
          colorBack={colorBack}
          colorShockwave={colorShockwave}
          intensity={intensity}
          expansion={expansion}
          shockwaveWidth={shockwaveWidth}
          particleDensity={particleDensity}
          energyPulse={energyPulse}
          heat={heat}
          scale={scale}
          speed={speed}
          radius={radius}
        />
      </Canvas>
    </div>
  ),
  
  'stellar-nursery': ({ colors, colorBack, colorDust, starFormationRate, dustDensity, gasTemperature, magneticField, brightness, turbulence, scale, speed, compression }) => (
    <div style={{ width: '100vw', height: '100vh' }}>
      <Canvas camera={{ position: [0, 0, 1], fov: 75 }}>
        <StellarNursery
          colors={colors}
          colorBack={colorBack}
          colorDust={colorDust}
          starFormationRate={starFormationRate}
          dustDensity={dustDensity}
          gasTemperature={gasTemperature}
          magneticField={magneticField}
          brightness={brightness}
          turbulence={turbulence}
          scale={scale}
          speed={speed}
          compression={compression}
        />
      </Canvas>
    </div>
  ),
  
  'cosmic-dust': ({ colors, colorBack, particleSize, density, drift, illumination, scattering, clumping, scale, speed, windSpeed, opacity }) => (
    <div style={{ width: '100vw', height: '100vh' }}>
      <Canvas camera={{ position: [0, 0, 1], fov: 75 }}>
        <CosmicDust
          colors={colors}
          colorBack={colorBack}
          particleSize={particleSize}
          density={density}
          drift={drift}
          illumination={illumination}
          scattering={scattering}
          clumping={clumping}
          scale={scale}
          speed={speed}
          windSpeed={windSpeed}
          opacity={opacity}
        />
      </Canvas>
    </div>
  ),
  
  'plasma-storm': ({ colors, colorBack, colorLightning, electricIntensity, magneticStrength, plasmaDensity, temperature, turbulence, dischargeProbability, scale, speed, chaos }) => (
    <div style={{ width: '100vw', height: '100vh' }}>
      <Canvas camera={{ position: [0, 0, 1], fov: 75 }}>
        <PlasmaStorm
          colors={colors}
          colorBack={colorBack}
          colorLightning={colorLightning}
          electricIntensity={electricIntensity}
          magneticStrength={magneticStrength}
          plasmaDensity={plasmaDensity}
          temperature={temperature}
          turbulence={turbulence}
          dischargeProbability={dischargeProbability}
          scale={scale}
          speed={speed}
          chaos={chaos}
        />
      </Canvas>
    </div>
  ),
  
  // Digital mesh shaders
  'digital-wave': ({ colors, meshColor, waveColor, backgroundColor, meshDensity, waveIntensity, waveSpeed, glowStrength, scale, speed }) => (
    <InteractiveShaderWrapper enableRipples={true} enableDistortion={true} distortionStrength={0.2}>
      <div style={{ width: '100vw', height: '100vh' }}>
        <DigitalWave />
      </div>
    </InteractiveShaderWrapper>
  ),
  
  'particle-field': ({ colors, particleColor, networkColor, backgroundColor, particleDensity, particleSize, networkStrength, depthFactor, bokehIntensity, scale, speed }) => (
    <InteractiveShaderWrapper enableRipples={true} enableDistortion={false}>
      <div style={{ width: '100vw', height: '100vh' }}>
        <ParticleField />
      </div>
    </InteractiveShaderWrapper>
  ),
  
  'data-stream': ({ colors, digitColor, gridColor, backgroundColor, perspectiveStrength, digitDensity, streamSpeed, glowIntensity, digitSize, scale, speed }) => (
    <InteractiveShaderWrapper enableRipples={true} enableDistortion={true} distortionStrength={0.3}>
      <div style={{ width: '100vw', height: '100vh' }}>
        <DataStream />
      </div>
    </InteractiveShaderWrapper>
  ),
  
  'network-blueprint': ({ colors, primaryColor, secondaryColor, accentColor, backgroundColor, complexity, layerCount, dataFlowSpeed, nodeIntensity, connectionDensity, scale, speed }) => (
    <InteractiveShaderWrapper enableRipples={true} enableDistortion={true} distortionStrength={0.4}>
      <div style={{ width: '100vw', height: '100vh' }}>
        <NetworkBlueprint />
      </div>
    </InteractiveShaderWrapper>
  )
};

function ShaderRenderer() {
  const { currentShader, parameters } = useShaderStore();
  const ShaderComponent = SHADER_COMPONENTS[currentShader];
  const params = parameters[currentShader] || {};
  
  if (!ShaderComponent) {
    return <div>Shader not found: {currentShader}</div>;
  }
  
  return (
    <Suspense fallback={<div>Loading shader...</div>}>
      <ShaderComponent {...params} />
    </Suspense>
  );
}

function ControlPanel({ isMinimized, toggleMinimize }) {
  const { 
    currentShader, 
    categories, 
    parameters, 
    presets,
    interactionStrength,
    enableMouseEffects,
    setShader, 
    setParameter, 
    applyPreset, 
    randomizeColors,
    resetView,
    setInteractionStrength,
    toggleMouseEffects
  } = useShaderStore();
  
  const currentParams = parameters[currentShader] || {};
  const currentPresets = presets[currentShader] || {};
  
  // Get all available shaders from categories
  const allShaders = Object.values(categories).flat();
  
  // Export functions
  const downloadHTML = () => {
    // Enhanced debug logging with validation
    console.log('Export Debug - HTML Template:', { 
      currentShader, 
      currentParams,
      shaderExists: currentShader in parameters,
      paramsValid: currentParams && Object.keys(currentParams).length > 0,
      isCosmicShader: ['nebula-cloud', 'galaxy-spiral', 'supernova-blast', 'stellar-nursery', 'cosmic-dust', 'plasma-storm'].includes(currentShader),
      timestamp: new Date().toISOString()
    });
    
    // Validate export data
    if (!currentShader || !currentParams) {
      console.error('Export Error: Missing shader or parameters');
      alert('Error: Missing shader configuration. Please select a shader first.');
      return;
    }
    
    try {
      const html = generateHTMLTemplate(currentShader, currentParams);
      const blob = new Blob([html], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${currentShader}-background.html`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      console.log('Export Success: HTML template downloaded');
    } catch (err) {
      console.error('Export Error:', err);
      alert('Failed to generate HTML template. Please check console for details.');
    }
  };
  
  const downloadConfig = () => {
    const config = exportConfiguration(currentShader, currentParams);
    const json = JSON.stringify(config, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${currentShader}-config.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };
  
  const copyLLMInstructions = async () => {
    // Enhanced debug logging with validation
    console.log('Export Debug - LLM Instructions:', { 
      currentShader, 
      currentParams,
      shaderExists: currentShader in parameters,
      paramsValid: currentParams && Object.keys(currentParams).length > 0,
      componentName: currentShader,
      timestamp: new Date().toISOString()
    });
    
    // Validate export data
    if (!currentShader || !currentParams) {
      console.error('Export Error: Missing shader or parameters');
      alert('Error: Missing shader configuration. Please select a shader first.');
      return;
    }
    
    try {
      const instructions = generateLLMInstructions(currentShader, currentParams);
      const text = `# Dynamic Background Instructions

## Configuration
${JSON.stringify(instructions, null, 2)}

## Quick Implementation
${instructions.implementations.react}

## LLM Prompt for Claude:
${instructions.prompts.claude}`;
      
      await navigator.clipboard.writeText(text);
      alert('LLM instructions copied to clipboard!');
      console.log('Export Success: LLM instructions generated and copied');
    } catch (err) {
      console.error('Export Error:', err);
      alert('Failed to copy to clipboard. Please check console for details.');
    }
  };
  
  const copyReactCode = async () => {
    // Enhanced debug logging with validation
    console.log('Export Debug - React Code:', { 
      currentShader, 
      currentParams,
      shaderExists: currentShader in parameters,
      paramsValid: currentParams && Object.keys(currentParams).length > 0,
      timestamp: new Date().toISOString()
    });
    
    // Validate export data
    if (!currentShader || !currentParams) {
      console.error('Export Error: Missing shader or parameters');
      alert('Error: Missing shader configuration. Please select a shader first.');
      return;
    }
    
    try {
      const instructions = generateLLMInstructions(currentShader, currentParams);
      await navigator.clipboard.writeText(instructions.implementations.react);
      alert('React component code copied to clipboard!');
      console.log('Export Success: React code generated and copied');
    } catch (err) {
      console.error('Export Error:', err);
      alert('Failed to copy to clipboard. Please check console for details.');
    }
  };
  
  return (
    <DraggablePanel defaultPosition={{ x: window.innerWidth - 320, y: 20 }}>
      <div>
        <div className="controls-header">
          <h2 className="controls-title" style={{ cursor: 'grab' }} title="Drag to move panel">
            🌌 Cosmic Library
          </h2>
          <button 
            className="minimize-btn"
            onClick={toggleMinimize}
            title={isMinimized ? "Expand panel" : "Minimize panel"}
          >
            {isMinimized ? '📖' : '➖'}
          </button>
        </div>
        
        {!isMinimized && (
          <div className="controls-content">
      
      {/* Shader Library Dropdown */}
      <div className="control-group">
        <label className="control-label">✨ Select Shader</label>
        <select 
          className="control-select library-dropdown"
          value={currentShader}
          onChange={(e) => setShader(e.target.value)}
        >
          {Object.entries(categories).map(([category, shaders]) => (
            <optgroup key={category} label={category.toUpperCase()}>
              {shaders.map(shader => (
                <option key={shader} value={shader}>
                  {shader.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>
      
      {/* Color Controls */}
      {Object.entries(currentParams).map(([key, value]) => {
        // Handle color parameters specially
        if ((key.includes('color') || key.includes('Color')) && typeof value === 'string') {
          return (
            <div key={key} className="control-group">
              <label className="control-label">
                {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <input
                  type="color"
                  value={value}
                  onChange={(e) => setParameter(key, e.target.value)}
                  style={{ 
                    width: '50px', 
                    height: '30px', 
                    border: '1px solid rgba(255,255,255,0.2)',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                />
                <input
                  type="text"
                  value={value}
                  onChange={(e) => setParameter(key, e.target.value)}
                  style={{ 
                    flex: 1,
                    background: 'rgba(255,255,255,0.1)',
                    border: '1px solid rgba(255,255,255,0.2)',
                    color: 'white',
                    padding: '4px 8px',
                    borderRadius: '4px'
                  }}
                />
              </div>
            </div>
          );
        }
        
        // Handle array of colors
        if (key === 'colors' && Array.isArray(value)) {
          return (
            <div key={key} className="control-group">
              <label className="control-label">Colors</label>
              {value.map((color, index) => (
                <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '5px' }}>
                  <input
                    type="color"
                    value={color}
                    onChange={(e) => {
                      const newColors = [...value];
                      newColors[index] = e.target.value;
                      setParameter('colors', newColors);
                    }}
                    style={{ 
                      width: '50px', 
                      height: '25px', 
                      border: '1px solid rgba(255,255,255,0.2)',
                      borderRadius: '4px',
                      cursor: 'pointer'
                    }}
                  />
                  <input
                    type="text"
                    value={color}
                    onChange={(e) => {
                      const newColors = [...value];
                      newColors[index] = e.target.value;
                      setParameter('colors', newColors);
                    }}
                    style={{ 
                      flex: 1,
                      background: 'rgba(255,255,255,0.1)',
                      border: '1px solid rgba(255,255,255,0.2)',
                      color: 'white',
                      padding: '2px 8px',
                      borderRadius: '4px',
                      fontSize: '12px'
                    }}
                  />
                </div>
              ))}
            </div>
          );
        }
        
        // Skip non-numeric values that aren't colors
        if (typeof value !== 'number') return null;
        
        return (
          <div key={key} className="control-group">
            <label className="control-label">
              {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
              <span className="control-value">
                {value.toFixed(2)}
              </span>
            </label>
            <input
              type="range"
              min={getMinValue(key)}
              max={getMaxValue(key)}
              step={getStepValue(key)}
              value={value}
              onChange={(e) => setParameter(key, parseFloat(e.target.value))}
              className="control-input"
            />
          </div>
        );
      })}
      
      {/* Presets */}
      {Object.keys(currentPresets).length > 0 && (
        <div className="control-group">
          <label className="control-label">Presets</label>
          <div className="preset-buttons">
            {Object.keys(currentPresets).map(presetKey => (
              <button
                key={presetKey}
                className="preset-button"
                onClick={() => applyPreset(presetKey)}
              >
                {presetKey.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
              </button>
            ))}
          </div>
        </div>
      )}
      
      {/* View Controls */}
      <div className="control-group">
        <button
          className="minimal-button"
          onClick={resetView}
          title="Reset view to center position. Touch: drag to pan | Mouse: Right-click and drag to pan | Double-click to reset"
        >
          🎯 Reset View
        </button>
      </div>

      {/* Mouse Interaction Controls */}
      <div className="control-group">
        <label className="control-label">Mouse Effects</label>
        <button
          className={`minimal-button ${enableMouseEffects ? 'active' : ''}`}
          onClick={toggleMouseEffects}
          title="Toggle mouse interaction effects. When enabled, backgrounds respond to mouse movement and clicks"
        >
          {enableMouseEffects ? '🖱️ Interactive' : '🖱️ Static'}
        </button>
        {enableMouseEffects && (
          <div style={{ marginTop: '10px' }}>
            <label className="control-label">
              Interaction Strength
              <span className="control-value">
                {interactionStrength.toFixed(2)}
              </span>
            </label>
            <input
              type="range"
              min={0}
              max={2}
              step={0.1}
              value={interactionStrength}
              onChange={(e) => setInteractionStrength(parseFloat(e.target.value))}
              className="control-input"
            />
          </div>
        )}
      </div>

      {/* Utility Buttons */}
      <div className="control-group">
        <button
          className="minimal-button"
          onClick={randomizeColors}
          title="Randomize all colors in the current shader. Creates new color combinations instantly"
        >
          🎨 Random Colors
        </button>
      </div>
      
      {/* Export Functions */}
      <div className="control-group">
        <label className="control-label">Export</label>
        <div className="minimal-buttons">
          <button
            className="minimal-button small"
            onClick={() => downloadHTML()}
            title="📄 HTML Export: Download a standalone HTML file with the current shader and settings. Opens directly in any browser"
          >
            📄
          </button>
          <button
            className="minimal-button small"
            onClick={() => downloadConfig()}
            title="⚙️ Config Export: Download JSON configuration file with all current parameters. Can be imported later to restore exact settings"
          >
            ⚙️
          </button>
          <button
            className="minimal-button small"
            onClick={() => copyLLMInstructions()}
            title="🤖 AI Instructions: Copy detailed instructions for AI assistants (Claude, ChatGPT) to recreate this exact background with code"
          >
            🤖
          </button>
          <button
            className="minimal-button small"
            onClick={() => copyReactCode()}
            title="⚛️ React Code: Copy ready-to-use React component code for this shader. Paste directly into your React application"
          >
            ⚛️
          </button>
        </div>
      </div>
      
      {/* Performance Info */}
      <div className="control-group">
        <label className="control-label">Current Shader</label>
        <div className="shader-info" title="Currently active shader effect">
          {currentShader.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
        </div>
      </div>
      
          </div>
        )}
      </div>
    </DraggablePanel>
  );
}

// Helper functions for parameter ranges
function getMinValue(key) {
  const ranges = {
    // Common parameters
    scale: 0.1, speed: 0, density: 0, opacity: 0,
    distortion: 0, strokeWidth: 0, intensity: 0,
    // Specific parameters
    amplitude: 0, frequency: 0, strength: 0,
    viscosity: 0, reflection: 0,
    dispersion: 0, rays: 1, ditherSize: 1, contrast: 0,
    grainSize: 0, blur: 0,
    thickness: 0, pulse: 0, panelSize: 0.1,
    rotation: -180, originX: 0, originY: 0, spread: 0.1, falloff: 0.1,
    cellSize: 0.01, randomness: 0, radius: 0, smoothness: 0,
    // Water parameters
    highlights: 0, layering: 0, edges: 0, waves: 0, caustic: 0, effectScale: 0.1,
    highlightColor: '#000000',
    // Fluted glass parameters
    count: 10, angle: 0,
    // Simplex noise parameters
    stepsPerColor: 1, softness: 0,
    // Cosmic parameters
    turbulence: 0, brightness: 0, flow: 0, layers: 1,
    armCount: 2, armWidth: 0.1, armCurve: 0.5,
    diskSize: 0.1, coreSize: 0.01, starDensity: 0,
    expansion: 0, shockwaveWidth: 0.01, particleDensity: 0,
    energyPulse: 0, heat: 0.5,
    starFormationRate: 0, dustDensity: 0, gasTemperature: 0,
    magneticField: 0, compression: 0,
    particleSize: 0.1, drift: 0, illumination: 0,
    scattering: 0, clumping: 0, windSpeed: 0,
    electricIntensity: 0, magneticStrength: 0, plasmaDensity: 0,
    temperature: 0.5, dischargeProbability: 0, chaos: 0,
    // Wave parameters
    direction: -1, cornerRadius: 0, waveCount: 1,
    // Digital mesh parameters
    meshDensity: 5, waveIntensity: 0, waveSpeed: 0.1, glowStrength: 0.1,
    particleDensity: 0.1, particleSize: 0.005, networkStrength: 0,
    depthFactor: 0.1, bokehIntensity: 0,
    perspectiveStrength: 0.1, digitDensity: 0.1, streamSpeed: 0.1,
    glowIntensity: 0.1, digitSize: 0.1,
    complexity: 0.1, layerCount: 1, dataFlowSpeed: 0.1,
    nodeIntensity: 0, connectionDensity: 0
  };
  return ranges[key] || 0;
}

function getMaxValue(key) {
  const ranges = {
    // Common parameters
    scale: 3, speed: 3, density: 2, opacity: 1,
    distortion: 2, strokeWidth: 2, intensity: 2,
    // Specific parameters
    amplitude: 2, frequency: 3, strength: 2,
    viscosity: 1, reflection: 1,
    dispersion: 1, rays: 24, ditherSize: 16, contrast: 3,
    grainSize: 2, blur: 30,
    thickness: 0.2, pulse: 2, panelSize: 1,
    rotation: 180, originX: 1, originY: 1, spread: 3, falloff: 3,
    cellSize: 0.5, randomness: 1, radius: 1, smoothness: 1,
    // Water parameters
    highlights: 1, layering: 1, edges: 1, waves: 1, caustic: 1, effectScale: 5,
    highlightColor: '#ffffff',
    // Fluted glass parameters
    count: 200, angle: 360,
    // Simplex noise parameters
    stepsPerColor: 10, softness: 1,
    // Cosmic parameters
    turbulence: 3, brightness: 2, flow: 1, layers: 8,
    armCount: 8, armWidth: 1, armCurve: 3,
    diskSize: 2, coreSize: 0.5, starDensity: 1,
    expansion: 2, shockwaveWidth: 0.5, particleDensity: 1,
    energyPulse: 2, heat: 3,
    starFormationRate: 1, dustDensity: 1, gasTemperature: 2,
    magneticField: 1, compression: 1,
    particleSize: 1, drift: 1, illumination: 1,
    scattering: 1, clumping: 1, windSpeed: 1,
    electricIntensity: 3, magneticStrength: 2, plasmaDensity: 1,
    temperature: 3, dischargeProbability: 1, chaos: 2,
    // Wave parameters
    direction: 1, cornerRadius: 1, waveCount: 8,
    // Digital mesh parameters
    meshDensity: 50, waveIntensity: 2, waveSpeed: 5, glowStrength: 3,
    particleDensity: 2, particleSize: 0.05, networkStrength: 2,
    depthFactor: 1, bokehIntensity: 1,
    perspectiveStrength: 2, digitDensity: 3, streamSpeed: 5,
    glowIntensity: 3, digitSize: 2,
    complexity: 3, layerCount: 10, dataFlowSpeed: 5,
    nodeIntensity: 2, connectionDensity: 2
  };
  return ranges[key] || 2;
}

function getStepValue(key) {
  const steps = {
    // Common parameters
    scale: 0.1, speed: 0.1, density: 0.1, opacity: 0.01,
    distortion: 0.1, strokeWidth: 0.05, intensity: 0.1,
    // Specific parameters
    amplitude: 0.1, frequency: 0.1, strength: 0.1,
    viscosity: 0.01, reflection: 0.01,
    dispersion: 0.01, rays: 1, ditherSize: 1, contrast: 0.1,
    grainSize: 0.1, blur: 0.5,
    thickness: 0.001, pulse: 0.1, panelSize: 0.01,
    rotation: 1, originX: 0.01, originY: 0.01, spread: 0.05, falloff: 0.05,
    cellSize: 0.001, randomness: 0.01, radius: 0.01, smoothness: 0.01,
    // Water parameters
    highlights: 0.01, layering: 0.01, edges: 0.01, waves: 0.01, caustic: 0.01, effectScale: 0.1,
    // Fluted glass parameters
    count: 1, angle: 1,
    // Simplex noise parameters
    stepsPerColor: 1, softness: 0.01,
    // Cosmic parameters
    turbulence: 0.1, brightness: 0.1, flow: 0.05, layers: 1,
    armCount: 1, armWidth: 0.05, armCurve: 0.1,
    diskSize: 0.1, coreSize: 0.01, starDensity: 0.05,
    expansion: 0.05, shockwaveWidth: 0.01, particleDensity: 0.05,
    energyPulse: 0.1, heat: 0.1,
    starFormationRate: 0.05, dustDensity: 0.05, gasTemperature: 0.1,
    magneticField: 0.05, compression: 0.05,
    particleSize: 0.05, drift: 0.05, illumination: 0.05,
    scattering: 0.05, clumping: 0.05, windSpeed: 0.05,
    electricIntensity: 0.1, magneticStrength: 0.05, plasmaDensity: 0.05,
    temperature: 0.1, dischargeProbability: 0.05, chaos: 0.1,
    // Wave parameters
    direction: 0.1, cornerRadius: 0.05, waveCount: 1,
    // Digital mesh parameters
    meshDensity: 1, waveIntensity: 0.1, waveSpeed: 0.1, glowStrength: 0.1,
    particleDensity: 0.1, particleSize: 0.001, networkStrength: 0.1,
    depthFactor: 0.05, bokehIntensity: 0.05,
    perspectiveStrength: 0.05, digitDensity: 0.1, streamSpeed: 0.1,
    glowIntensity: 0.1, digitSize: 0.05,
    complexity: 0.1, layerCount: 1, dataFlowSpeed: 0.1,
    nodeIntensity: 0.1, connectionDensity: 0.1
  };
  return steps[key] || 0.01;
}

function App() {
  return (
    <div className="app">
      <div className="shader-container">
        <MouseInteractionProvider>
          <GestureControls>
            <ShaderRenderer />
          </GestureControls>
        </MouseInteractionProvider>
      </div>
      <ControlPanel />
    </div>
  );
}

export default App;