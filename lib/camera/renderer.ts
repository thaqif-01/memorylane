// A small WebGL renderer that applies a CameraLook to a video frame (or any
// image) in real time. The same shader draws the live preview and the saved
// photo, so what the guest sees is what they get. Nothing leaves the browser.

import type { CameraLook } from "./filters";

const VERTEX = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  // v_uv has its origin at the top left, like an image.
  v_uv = vec2(a_pos.x * 0.5 + 0.5, 0.5 - a_pos.y * 0.5);
  gl_Position = vec4(a_pos, 0.0, 1.0);
}`;

const FRAGMENT = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D u_tex;
uniform vec4 u_crop;
uniform float u_mirror;
uniform vec3 u_balance;
uniform float u_exposure;
uniform float u_contrast;
uniform float u_saturation;
uniform float u_lift;
uniform float u_roll;
uniform float u_mono;
uniform vec3 u_toneShadow;
uniform vec3 u_toneHighlight;
uniform float u_tone;
uniform float u_grain;
uniform float u_vignette;
uniform float u_leak;
uniform vec3 u_leakColor;
uniform vec2 u_leakPos;
uniform float u_aspect;
uniform vec2 u_grainGrid;
uniform float u_seed;
varying vec2 v_uv;

const vec3 LUMA = vec3(0.299, 0.587, 0.114);

// Film rolls highlights off gently instead of clipping them, so whites stay white.
vec3 shoulder(vec3 x) {
  vec3 over = max(x - 0.78, vec3(0.0));
  return min(x, vec3(0.78)) + over / (1.0 + over * 1.2);
}

float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

void main() {
  vec2 uv = v_uv;
  if (u_mirror > 0.5) uv.x = 1.0 - uv.x;
  vec3 c = texture2D(u_tex, u_crop.xy + uv * u_crop.zw).rgb;

  // Exposure and white balance, then contrast, colour and faded blacks.
  c *= u_balance * exp2(u_exposure);
  c = (c - 0.5) * u_contrast + 0.5;
  float l = dot(c, LUMA);
  c = mix(vec3(l), c, u_saturation);
  c = mix(c, vec3(dot(c, LUMA)), u_mono);
  c = shoulder(max(c, vec3(0.0)));
  c = clamp(c * (1.0 - u_lift - u_roll) + u_lift, 0.0, 1.0);

  // Split tone: one colour in the shadows, another in the highlights.
  float lum = dot(c, LUMA);
  vec3 tint = mix(u_toneShadow, u_toneHighlight, smoothstep(0.15, 0.85, lum));
  c = mix(c, clamp(c * tint * 2.0, 0.0, 1.0), u_tone);

  // Light leak, screen-blended from one corner.
  vec2 d2 = (uv - u_leakPos) * vec2(u_aspect, 1.0);
  float leak = 1.0 - smoothstep(0.0, 0.62, length(d2));
  c = 1.0 - (1.0 - c) * (1.0 - u_leakColor * leak * leak * u_leak);

  // Darker corners.
  float vig = smoothstep(0.3, 0.9, length(uv - 0.5) * 1.45);
  c *= 1.0 - u_vignette * vig;

  // Film grain, strongest in the midtones.
  float n = hash(floor(uv * u_grainGrid) + vec2(u_seed, u_seed * 1.37)) - 0.5;
  float mid = clamp(1.0 - abs(dot(c, LUMA) - 0.5) * 1.6, 0.0, 1.0);
  c += n * u_grain * (0.35 + 0.65 * mid);

  gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}`;

export interface RenderOptions {
  /** Flip left to right, as a selfie looks on the screen. */
  mirror: boolean;
  /** Changes the grain pattern; vary it between frames. */
  seed: number;
  /** Output width divided by height. The source is cropped to fit. */
  aspect: number;
}

export interface Renderer {
  canvas: HTMLCanvasElement;
  setSize(width: number, height: number): void;
  render(source: TexImageSource, sourceWidth: number, sourceHeight: number, look: CameraLook, options: RenderOptions): void;
  /** Releases the GPU context. The canvas can't be used again. */
  destroy(): void;
}

/** The part of a source image (as fractions of its size) that fills an output of this aspect ratio. */
export function coverCrop(sourceWidth: number, sourceHeight: number, aspect: number) {
  const sourceAspect = sourceWidth / sourceHeight;
  if (sourceAspect > aspect) {
    const w = aspect / sourceAspect;
    return { x: (1 - w) / 2, y: 0, w, h: 1 };
  }
  const h = sourceAspect / aspect;
  return { x: 0, y: (1 - h) / 2, w: 1, h };
}

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/** Grain cells across the short side, so the grain looks alike in the preview and the saved photo. */
const GRAIN_CELLS = 640;

/** Returns null when this browser can't do WebGL; the caller then falls back to the phone's own camera. */
export function createRenderer(canvas: HTMLCanvasElement, { preserveDrawingBuffer = false } = {}): Renderer | null {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false, stencil: false, preserveDrawingBuffer });
  if (!gl) return null;

  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  const program = gl.createProgram();
  if (!vertex || !fragment || !program) return null;
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "a_pos");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

  const loc = (name: string) => gl.getUniformLocation(program, name);
  const u = {
    crop: loc("u_crop"),
    mirror: loc("u_mirror"),
    balance: loc("u_balance"),
    exposure: loc("u_exposure"),
    contrast: loc("u_contrast"),
    saturation: loc("u_saturation"),
    lift: loc("u_lift"),
    roll: loc("u_roll"),
    mono: loc("u_mono"),
    toneShadow: loc("u_toneShadow"),
    toneHighlight: loc("u_toneHighlight"),
    tone: loc("u_tone"),
    grain: loc("u_grain"),
    vignette: loc("u_vignette"),
    leak: loc("u_leak"),
    leakColor: loc("u_leakColor"),
    leakPos: loc("u_leakPos"),
    aspect: loc("u_aspect"),
    grainGrid: loc("u_grainGrid"),
    seed: loc("u_seed"),
  };

  return {
    canvas,
    setSize(width, height) {
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
    },
    render(source, sourceWidth, sourceHeight, look, options) {
      const { width, height } = canvas;
      gl.viewport(0, 0, width, height);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);

      const crop = coverCrop(sourceWidth, sourceHeight, options.aspect);
      const short = Math.min(width, height);
      gl.uniform4f(u.crop, crop.x, crop.y, crop.w, crop.h);
      gl.uniform1f(u.mirror, options.mirror ? 1 : 0);
      gl.uniform3fv(u.balance, look.balance);
      gl.uniform1f(u.exposure, look.exposure);
      gl.uniform1f(u.contrast, look.contrast);
      gl.uniform1f(u.saturation, look.saturation);
      gl.uniform1f(u.lift, look.lift);
      gl.uniform1f(u.roll, look.roll);
      gl.uniform1f(u.mono, look.mono);
      gl.uniform3fv(u.toneShadow, look.toneShadow);
      gl.uniform3fv(u.toneHighlight, look.toneHighlight);
      gl.uniform1f(u.tone, look.tone);
      gl.uniform1f(u.grain, look.grain);
      gl.uniform1f(u.vignette, look.vignette);
      gl.uniform1f(u.leak, look.leak);
      gl.uniform3fv(u.leakColor, look.leakColor);
      gl.uniform2fv(u.leakPos, look.leakPos);
      gl.uniform1f(u.aspect, width / height);
      gl.uniform2f(u.grainGrid, (width / short) * GRAIN_CELLS, (height / short) * GRAIN_CELLS);
      gl.uniform1f(u.seed, options.seed);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    destroy() {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
