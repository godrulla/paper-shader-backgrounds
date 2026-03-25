// Export utilities for generating HTML templates and LLM instructions

// Helper function to check if shader is cosmic (Canvas-based)
function isCosmicShader(shaderType) {
  const cosmicShaders = ['nebula-cloud', 'galaxy-spiral', 'supernova-blast', 'stellar-nursery', 'cosmic-dust', 'plasma-storm'];
  return cosmicShaders.includes(shaderType);
}

// Generate standalone HTML template
export function generateHTMLTemplate(shaderType, parameters) {
  const config = {
    shaderType,
    parameters,
    timestamp: new Date().toISOString()
  };

  // Handle cosmic shaders differently (they need Canvas/R3F)
  if (isCosmicShader(shaderType)) {
    return generateCosmicShaderHTML(shaderType, parameters, config);
  }

  const htmlTemplate = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Dynamic Background - ${shaderType}</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            width: 100vw;
            height: 100vh;
            overflow: hidden;
            background: #000;
        }
        
        #background-container {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            z-index: -1;
        }
        
        .content {
            position: relative;
            z-index: 1;
            color: white;
            padding: 2rem;
        }
        
        .config-display {
            position: fixed;
            top: 1rem;
            right: 1rem;
            background: rgba(0,0,0,0.8);
            padding: 1rem;
            border-radius: 8px;
            font-family: monospace;
            font-size: 12px;
            max-width: 300px;
            opacity: 0.7;
        }
        
        .config-display:hover {
            opacity: 1;
        }
        
        .fallback-background {
            width: 100vw;
            height: 100vh;
            background: ${generateCSSFallback(shaderType, parameters).split('background: ')[1]?.split(';')[0] || 'linear-gradient(45deg, #ff6b6b, #4ecdc4)'};
            background-size: 400% 400%;
            animation: gradient-shift 8s ease infinite;
        }
        
        @keyframes gradient-shift {
            0% { background-position: 0% 50%; }
            50% { background-position: 100% 50%; }
            100% { background-position: 0% 50%; }
        }
    </style>
</head>
<body>
    <div id="background-container"></div>
    
    <div class="content">
        <h1>Dynamic Background: ${shaderType}</h1>
        <p>Generated background using Paper Design Shaders</p>
    </div>
    
    <div class="config-display">
        <strong>Configuration:</strong><br>
        <code>${JSON.stringify(config, null, 2)}</code>
    </div>

    <!-- Paper Design Shaders -->
    <script type="module">
        try {
            // Try to import from the Paper Design Shaders library
            const { ${getShaderImportName(shaderType)} } = await import('https://unpkg.com/@paper-design/shaders-react@latest/dist/index.js');
            
            const container = document.getElementById('background-container');
            
            const shader = new ${getShaderImportName(shaderType)}({
                ...${JSON.stringify(parameters, null, 12)},
                element: container
            });
            
            shader.render();
        } catch (error) {
            console.warn('Paper Design Shaders not available, using CSS fallback:', error);
            // Apply CSS fallback
            const container = document.getElementById('background-container');
            container.classList.add('fallback-background');
        }
    </script>
</body>
</html>`;

  return htmlTemplate;
}

// Generate HTML template for cosmic shaders (Canvas-based)
function generateCosmicShaderHTML(shaderType, parameters, config) {
  const colors = extractColorParameters(parameters);
  const primaryColor = colors[0] || '#ff6b6b';
  const secondaryColor = colors[1] || '#4ecdc4';
  
  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Dynamic Background - ${shaderType}</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            width: 100vw;
            height: 100vh;
            overflow: hidden;
            background: #000;
        }
        
        #background-container {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            z-index: -1;
        }
        
        .content {
            position: relative;
            z-index: 1;
            color: white;
            padding: 2rem;
        }
        
        .config-display {
            position: fixed;
            top: 1rem;
            right: 1rem;
            background: rgba(0,0,0,0.8);
            padding: 1rem;
            border-radius: 8px;
            font-family: monospace;
            font-size: 12px;
            max-width: 300px;
            opacity: 0.7;
        }
        
        .config-display:hover {
            opacity: 1;
        }
        
        .cosmic-fallback {
            width: 100vw;
            height: 100vh;
            background: radial-gradient(circle at 50% 50%, ${primaryColor}, ${secondaryColor}, #000);
            background-size: 400% 400%;
            animation: cosmic-pulse 12s ease infinite;
        }
        
        @keyframes cosmic-pulse {
            0% { background-position: 0% 50%; transform: scale(1); }
            33% { background-position: 100% 50%; transform: scale(1.05); }
            66% { background-position: 50% 100%; transform: scale(0.95); }
            100% { background-position: 0% 50%; transform: scale(1); }
        }
        
        .warning {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            text-align: center;
            color: rgba(255,255,255,0.8);
            font-family: monospace;
        }
    </style>
</head>
<body>
    <div id="background-container" class="cosmic-fallback">
        <div class="warning">
            <h3>Cosmic Shader Preview</h3>
            <p>This ${shaderType} shader uses Canvas/WebGL rendering.<br>
            For full functionality, use the React component in your application.</p>
        </div>
    </div>
    
    <div class="content">
        <h1>Dynamic Background: ${shaderType}</h1>
        <p>Cosmic shader with CSS fallback - use React component for full effect</p>
    </div>
    
    <div class="config-display">
        <strong>Configuration:</strong><br>
        <code>${JSON.stringify(config, null, 2)}</code>
        <br><br>
        <strong>Note:</strong> This cosmic shader requires React Three Fiber for full functionality.
        Use the provided React component code instead.
    </div>
</body>
</html>`;
}

// Generate LLM instructions
export function generateLLMInstructions(shaderType, parameters) {
  const instructions = {
    type: "Dynamic Background Implementation",
    shader: shaderType,
    framework: "Paper Design Shaders",
    timestamp: new Date().toISOString(),
    
    quickStart: {
      installation: "npm install @paper-design/shaders-react",
      basicUsage: generateReactComponent(shaderType, parameters),
      vanillaJS: generateVanillaJSUsage(shaderType, parameters)
    },
    
    parameters: {
      description: "Adjustable parameters for customization",
      values: parameters,
      ranges: getParameterRanges(parameters)
    },
    
    customization: {
      colors: extractColorParameters(parameters),
      animation: extractAnimationParameters(parameters),
      structure: extractStructureParameters(parameters)
    },
    
    implementations: {
      react: generateReactComponent(shaderType, parameters),
      vanilla: generateVanillaJSUsage(shaderType, parameters),
      css_fallback: generateCSSFallback(shaderType, parameters)
    },
    
    prompts: {
      claude: generateClaudePrompt(shaderType, parameters),
      chatgpt: generateChatGPTPrompt(shaderType, parameters),
      generic: generateGenericPrompt(shaderType, parameters)
    }
  };

  return instructions;
}

// Helper functions
function getShaderImportName(shaderType) {
  const nameMap = {
    // Basic shaders
    'mesh': 'MeshGradient',
    'dots': 'DotOrbit',
    
    // Pattern shaders
    'spiral': 'Spiral',
    'swirl': 'Swirl',
    'warp': 'Warp',
    'waves': 'Waves',
    
    // Noise shaders
    'perlin-noise': 'PerlinNoise',
    'simplex-noise': 'SimplexNoise',
    'neuro-noise': 'NeuroNoise',
    
    // Fluid shaders
    'metaballs': 'Metaballs',
    'liquid-metal': 'LiquidMetal',
    'water': 'Water',
    'smoke-ring': 'SmokeRing',
    
    // Effect shaders
    'god-rays': 'GodRays',
    'dithering': 'Dithering',
    'grain-gradient': 'GrainGradient',
    'fluted-glass': 'FlutedGlass',
    
    // UI shaders
    'pulsing-border': 'PulsingBorder',
    'color-panels': 'ColorPanels',
    
    // Voronoi
    'voronoi': 'Voronoi',
    
    // Cosmic shaders (these use Canvas/R3F, different handling needed)
    'nebula-cloud': 'NebulaCloud',
    'galaxy-spiral': 'GalaxySpiral',
    'supernova-blast': 'SupernovaBlast',
    'stellar-nursery': 'StellarNursery',
    'cosmic-dust': 'CosmicDust',
    'plasma-storm': 'PlasmaStorm'
  };
  
  if (!nameMap[shaderType]) {
    console.warn(`Unknown shader type: ${shaderType}, falling back to MeshGradient`);
  }
  
  return nameMap[shaderType] || 'MeshGradient';
}

function generateReactComponent(shaderType, parameters) {
  const componentName = getShaderImportName(shaderType);
  
  // Handle cosmic shaders differently (Canvas-based)
  if (isCosmicShader(shaderType)) {
    return `import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
// Import your custom ${componentName} component
// import ${componentName} from './shaders/cosmic/${componentName}';

export default function DynamicBackground() {
  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <Canvas camera={{ position: [0, 0, 1], fov: 75 }}>
        <Suspense fallback={null}>
          <${componentName}
            ${Object.entries(parameters).map(([key, value]) => {
              if (Array.isArray(value)) {
                return `${key}={${JSON.stringify(value)}}`;
              }
              return `${key}={${typeof value === 'string' ? `"${value}"` : value}}`;
            }).join('\n            ')}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}

// Note: This cosmic shader requires:
// 1. @react-three/fiber for Canvas
// 2. Custom shader implementation
// 3. WebGL support`;
  }
  
  return `import React from 'react';
import { ${componentName} } from '@paper-design/shaders-react';

export default function DynamicBackground() {
  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <${componentName}
        ${Object.entries(parameters).map(([key, value]) => {
          if (Array.isArray(value)) {
            return `${key}={${JSON.stringify(value)}}`;
          }
          return `${key}={${typeof value === 'string' ? `"${value}"` : value}}`;
        }).join('\n        ')}
        style={{ width: '100%', height: '100%' }}
      />
    </div>
  );
}`;
}

function generateVanillaJSUsage(shaderType, parameters) {
  const className = getShaderImportName(shaderType);
  
  // Handle cosmic shaders differently 
  if (isCosmicShader(shaderType)) {
    return `// Cosmic shaders (${shaderType}) require Canvas/WebGL rendering
// This is not directly available in vanilla JS without a framework
// Consider using the React implementation instead

// Alternative: CSS Fallback for cosmic shader
const container = document.getElementById('background-container');
const colors = ${JSON.stringify(extractColorParameters(parameters))};

// Apply cosmic-style CSS animation
container.style.background = \`radial-gradient(circle, \${colors[0] || '#ff6b6b'}, \${colors[1] || '#4ecdc4'}, #000)\`;
container.style.backgroundSize = '400% 400%';
container.style.animation = 'cosmic-pulse 12s ease infinite';

// Add keyframes programmatically
const style = document.createElement('style');
style.textContent = \`
  @keyframes cosmic-pulse {
    0% { background-position: 0% 50%; transform: scale(1); }
    33% { background-position: 100% 50%; transform: scale(1.05); }
    66% { background-position: 50% 100%; transform: scale(0.95); }
    100% { background-position: 0% 50%; transform: scale(1); }
  }
\`;
document.head.appendChild(style);`;
  }
  
  return `import { ${className} } from '@paper-design/shaders';

const container = document.getElementById('background-container');

const shader = new ${className}({
  ${Object.entries(parameters).map(([key, value]) => 
    `${key}: ${JSON.stringify(value)}`
  ).join(',\n  ')},
  element: container
});

shader.render();`;
}

function generateCSSFallback(shaderType, parameters) {
  const colors = extractColorParameters(parameters);
  const primaryColor = colors[0] || '#ff6b6b';
  const secondaryColor = colors[1] || '#4ecdc4';
  
  return `.fallback-background {
  width: 100vw;
  height: 100vh;
  background: linear-gradient(45deg, ${primaryColor}, ${secondaryColor});
  background-size: 400% 400%;
  animation: gradient-shift 8s ease infinite;
}

@keyframes gradient-shift {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}`;
}

function extractColorParameters(parameters) {
  const colors = [];
  Object.entries(parameters).forEach(([key, value]) => {
    if (key.includes('color') || key.includes('Color') || key === 'colors') {
      if (Array.isArray(value)) {
        colors.push(...value);
      } else if (typeof value === 'string' && value.startsWith('#')) {
        colors.push(value);
      }
    }
  });
  return [...new Set(colors)]; // Remove duplicates
}

function extractAnimationParameters(parameters) {
  const animationParams = {};
  const animationKeys = ['speed', 'time', 'direction', 'rotation', 'flow', 'pulse', 'expansion'];
  
  animationKeys.forEach(key => {
    if (parameters[key] !== undefined) {
      animationParams[key] = parameters[key];
    }
  });
  
  return animationParams;
}

function extractStructureParameters(parameters) {
  const structureParams = {};
  const structureKeys = ['scale', 'density', 'amplitude', 'frequency', 'radius', 'thickness', 'layers'];
  
  structureKeys.forEach(key => {
    if (parameters[key] !== undefined) {
      structureParams[key] = parameters[key];
    }
  });
  
  return structureParams;
}

function getParameterRanges(parameters) {
  const ranges = {};
  Object.keys(parameters).forEach(key => {
    ranges[key] = getParameterRange(key);
  });
  return ranges;
}

function getParameterRange(key) {
  const rangeMap = {
    scale: { min: 0.1, max: 3, step: 0.1 },
    speed: { min: 0, max: 3, step: 0.1 },
    density: { min: 0, max: 2, step: 0.1 },
    amplitude: { min: 0, max: 2, step: 0.1 },
    frequency: { min: 0, max: 3, step: 0.1 },
    radius: { min: 0, max: 1, step: 0.01 },
    opacity: { min: 0, max: 1, step: 0.01 }
  };
  return rangeMap[key] || { min: 0, max: 2, step: 0.01 };
}

function generateClaudePrompt(shaderType, parameters) {
  const isCosmicType = isCosmicShader(shaderType);
  
  if (isCosmicType) {
    return `Create a dynamic background using a custom "${shaderType}" shader (cosmic type) with these exact parameters:

${JSON.stringify(parameters, null, 2)}

This is a cosmic shader that uses Canvas/React Three Fiber. Please provide:

1. React component implementation using @react-three/fiber Canvas
2. Custom shader material with GLSL code for the "${shaderType}" effect
3. CSS fallback with radial gradients and animations for non-WebGL browsers
4. Full HTML page with Canvas fallback

Requirements:
- Full viewport coverage (100vw x 100vh)
- WebGL/Canvas rendering with Three.js
- Mobile-optimized performance
- Proper error handling and fallbacks

Note: This shader requires WebGL support and uses custom GLSL shaders, not the standard Paper Design Shaders library.`;
  }
  
  return `Create a dynamic background using the Paper Design Shaders library. I want to implement a "${shaderType}" shader with these exact parameters:

${JSON.stringify(parameters, null, 2)}

Please provide:
1. React component implementation using @paper-design/shaders-react
2. Vanilla JavaScript version using @paper-design/shaders  
3. CSS fallback for unsupported browsers
4. Full HTML page with the background integrated

Requirements:
- Use the correct component: ${getShaderImportName(shaderType)}
- Full viewport coverage (100vw x 100vh)
- Mobile-optimized performance
- Error handling with CSS fallbacks

Make sure to import the exact component name "${getShaderImportName(shaderType)}" from the library.`;
}

function generateChatGPTPrompt(shaderType, parameters) {
  return `I need help implementing a dynamic "${shaderType}" background using Paper Design Shaders library.

Configuration:
${JSON.stringify(parameters, null, 2)}

Requirements:
- Full viewport coverage (100vw x 100vh)
- Responsive design
- Good performance
- React component + vanilla JS versions

Can you provide the complete implementation code?`;
}

function generateGenericPrompt(shaderType, parameters) {
  return `Implement a "${shaderType}" dynamic background with Paper Design Shaders:

Parameters: ${JSON.stringify(parameters, null, 2)}

Provide React and vanilla JavaScript implementations.`;
}

// Export configuration as JSON
export function exportConfiguration(shaderType, parameters) {
  return {
    version: "1.0.0",
    type: "paper-design-shader-config",
    shader: shaderType,
    parameters: parameters,
    metadata: {
      created: new Date().toISOString(),
      library: "@paper-design/shaders-react",
      framework: "React"
    }
  };
}

// Import configuration from JSON
export function importConfiguration(configJSON) {
  try {
    const config = JSON.parse(configJSON);
    if (config.type === "paper-design-shader-config") {
      return {
        shaderType: config.shader,
        parameters: config.parameters,
        metadata: config.metadata
      };
    }
    throw new Error("Invalid configuration format");
  } catch (error) {
    throw new Error(`Failed to import configuration: ${error.message}`);
  }
}