// Common GLSL utility functions and constants

export const GLSL_UTILS = `
  // Math constants
  #define PI 3.14159265359
  #define TWO_PI 6.28318530718
  #define HALF_PI 1.5707963268
  
  // Color conversion utilities
  vec3 hsv2rgb(vec3 c) {
    vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
    vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
    return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
  }
  
  vec3 rgb2hsv(vec3 c) {
    vec4 K = vec4(0.0, -1.0 / 3.0, 2.0 / 3.0, -1.0);
    vec4 p = mix(vec4(c.bg, K.wz), vec4(c.gb, K.xy), step(c.b, c.g));
    vec4 q = mix(vec4(p.xyw, c.r), vec4(c.r, p.yzx), step(p.x, c.r));
    float d = q.x - min(q.w, q.y);
    float e = 1.0e-10;
    return vec3(abs(q.z + (q.w - q.y) / (6.0 * d + e)), d / (q.x + e), q.x);
  }
  
  // Rotation matrix
  mat2 rot(float angle) {
    float c = cos(angle);
    float s = sin(angle);
    return mat2(c, -s, s, c);
  }
  
  // Smooth minimum
  float smin(float a, float b, float k) {
    float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
    return mix(b, a, h) - k * h * (1.0 - h);
  }
  
  // Hash functions for noise
  float hash(float n) {
    return fract(sin(n) * 43758.5453);
  }
  
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
  }
  
  vec2 hash2(vec2 p) {
    return fract(sin(vec2(dot(p, vec2(12.9898, 78.233)), 
                          dot(p, vec2(39.346, 11.135)))) * 43758.5453);
  }
  
  // Noise functions
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    
    return mix(mix(hash(i + vec2(0.0, 0.0)), 
                   hash(i + vec2(1.0, 0.0)), u.x),
               mix(hash(i + vec2(0.0, 1.0)), 
                   hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  
  // Fractal Brownian Motion
  float fbm(vec2 p, int octaves) {
    float value = 0.0;
    float amplitude = 0.5;
    float frequency = 1.0;
    
    for(int i = 0; i < 8; i++) {
      if(i >= octaves) break;
      value += amplitude * noise(p * frequency);
      amplitude *= 0.5;
      frequency *= 2.0;
    }
    
    return value;
  }
  
  // Domain warping
  vec2 warp(vec2 p, float strength) {
    return p + vec2(
      fbm(p + vec2(1.7, 9.2), 4),
      fbm(p + vec2(8.3, 2.8), 4)
    ) * strength;
  }
  
  // SDF (Signed Distance Functions)
  float sdCircle(vec2 p, float r) {
    return length(p) - r;
  }
  
  float sdBox(vec2 p, vec2 b) {
    vec2 d = abs(p) - b;
    return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
  }
  
  float sdEquilateralTriangle(vec2 p) {
    const float k = sqrt(3.0);
    p.x = abs(p.x) - 1.0;
    p.y = p.y + 1.0 / k;
    if(p.x + k * p.y > 0.0) p = vec2(p.x - k * p.y, -k * p.x - p.y) / 2.0;
    p.x -= clamp(p.x, -2.0, 0.0);
    return -length(p) * sign(p.y);
  }
  
  // Complex number operations for fractals
  vec2 cmul(vec2 a, vec2 b) {
    return vec2(a.x * b.x - a.y * b.y, a.x * b.y + a.y * b.x);
  }
  
  vec2 cdiv(vec2 a, vec2 b) {
    float d = dot(b, b);
    return vec2(dot(a, b), a.y * b.x - a.x * b.y) / d;
  }
  
  float cabs(vec2 z) {
    return sqrt(z.x * z.x + z.y * z.y);
  }
  
  // Mandelbrot iteration
  int mandelbrot(vec2 c, int maxIter) {
    vec2 z = vec2(0.0);
    for(int i = 0; i < maxIter; i++) {
      if(dot(z, z) > 4.0) return i;
      z = cmul(z, z) + c;
    }
    return maxIter;
  }
  
  // Julia set iteration
  int julia(vec2 z, vec2 c, int maxIter) {
    for(int i = 0; i < maxIter; i++) {
      if(dot(z, z) > 4.0) return i;
      z = cmul(z, z) + c;
    }
    return maxIter;
  }
  
  // Color palettes
  vec3 palette(float t, vec3 a, vec3 b, vec3 c, vec3 d) {
    return a + b * cos(TWO_PI * (c * t + d));
  }
  
  vec3 rainbowPalette(float t) {
    return palette(t, 
      vec3(0.5, 0.5, 0.5),
      vec3(0.5, 0.5, 0.5),
      vec3(1.0, 1.0, 1.0),
      vec3(0.0, 0.33, 0.67)
    );
  }
  
  vec3 firePalette(float t) {
    return palette(t,
      vec3(0.5, 0.0, 0.0),
      vec3(0.5, 0.5, 0.0),
      vec3(1.0, 1.0, 0.0),
      vec3(0.0, 0.1, 0.2)
    );
  }
  
  vec3 icePalette(float t) {
    return palette(t,
      vec3(0.0, 0.2, 0.5),
      vec3(0.2, 0.3, 0.5),
      vec3(0.2, 0.5, 1.0),
      vec3(0.0, 0.3, 0.6)
    );
  }
  
  vec3 electricPalette(float t) {
    return palette(t,
      vec3(0.1, 0.0, 0.5),
      vec3(0.4, 0.2, 0.5),
      vec3(1.0, 0.5, 0.2),
      vec3(0.0, 0.2, 0.4)
    );
  }
`;

// Vertex shader for fullscreen quad
export const FULLSCREEN_VERTEX = `
  attribute vec2 position;
  varying vec2 vUv;
  
  void main() {
    vUv = position * 0.5 + 0.5;
    gl_Position = vec4(position, 0.0, 1.0);
  }
`;

// Create fullscreen quad geometry
export function createFullscreenQuad() {
  const vertices = new Float32Array([
    -1, -1,
     1, -1,
    -1,  1,
     1,  1
  ]);
  
  const indices = new Uint16Array([0, 1, 2, 2, 1, 3]);
  
  return { vertices, indices };
}

// Create shader material with Three.js
export function createShaderMaterial(fragmentShader, uniforms = {}) {
  return {
    vertexShader: FULLSCREEN_VERTEX,
    fragmentShader: GLSL_UTILS + fragmentShader,
    uniforms: {
      u_time: { value: 0 },
      u_resolution: { value: [window.innerWidth, window.innerHeight] },
      u_mouse: { value: [0, 0] },
      ...uniforms
    }
  };
}

// Animation frame utilities
export class AnimationLoop {
  constructor(callback) {
    this.callback = callback;
    this.isRunning = false;
    this.startTime = 0;
    this.currentTime = 0;
  }
  
  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.startTime = performance.now();
    this.tick();
  }
  
  stop() {
    this.isRunning = false;
  }
  
  tick = () => {
    if (!this.isRunning) return;
    
    this.currentTime = (performance.now() - this.startTime) / 1000;
    this.callback(this.currentTime);
    
    requestAnimationFrame(this.tick);
  }
}

// Performance monitoring
export class PerformanceMonitor {
  constructor() {
    this.frames = [];
    this.lastTime = performance.now();
  }
  
  update() {
    const now = performance.now();
    const delta = now - this.lastTime;
    this.lastTime = now;
    
    this.frames.push(delta);
    if (this.frames.length > 60) {
      this.frames.shift();
    }
  }
  
  getFPS() {
    if (this.frames.length === 0) return 0;
    const avgDelta = this.frames.reduce((a, b) => a + b) / this.frames.length;
    return Math.round(1000 / avgDelta);
  }
  
  getFrameTime() {
    if (this.frames.length === 0) return 0;
    return Math.round(this.frames[this.frames.length - 1] * 100) / 100;
  }
}