import { createImageProgram, uploadImageTexture } from "../image-shader";
import type { RetroEffect } from "./retro-preference";
import { copyRetroFrame } from "../transitions/transition-artwork";

const fragmentSource = `
  #ifdef GL_FRAGMENT_PRECISION_HIGH
    precision highp float;
  #else
    precision mediump float;
  #endif

  uniform sampler2D artwork;
  uniform vec2 size;
  uniform bool useCrt;
  uniform bool useGrain;
  uniform bool animated;
  uniform float phase;
  uniform vec3 pointer;
  varying vec2 uv;

  vec3 sampleArt(vec2 pixel) {
    vec2 point = clamp(pixel, vec2(0.5), size - 0.5) / size;
    return texture2D(artwork, vec2(point.x, 1.0 - point.y)).rgb;
  }

  float hash(vec2 point) {
    vec3 key = fract(vec3(point.xyx) * 0.1031);
    key += dot(key, key.yzx + 33.33);
    return fract((key.x + key.y) * key.z);
  }

  float bayer2(vec2 cell) {
    vec2 bit = mod(cell, 2.0);
    return 2.0 * mod(bit.x + bit.y, 2.0) + bit.y;
  }

  float dither(vec2 cell) {
    return (4.0 * bayer2(cell) + bayer2(floor(cell / 2.0)) + 0.5) / 16.0 - 0.5;
  }

  vec3 quantize(vec3 color, float steps, float threshold) {
    return clamp(floor(color * steps + threshold + 0.5) / steps, 0.0, 1.0);
  }

  vec3 ditheredGrain(vec3 color, vec2 pixel) {
    float light = dot(color, vec3(0.299, 0.587, 0.114));
    vec3 muted = mix(color, vec3(light), 0.18);
    muted *= vec3(1.055, 0.995, 0.92);
    vec2 cell = floor(pixel / 2.0);
    float grain = (hash(cell + 11.0) - 0.5) * (0.065 - 0.041 * light);
    vec3 limited = quantize(muted + grain, 11.0, dither(cell) * 0.92);
    return mix(muted, limited, 0.7);
  }

  vec3 crtWave(vec2 pixel) {
    vec2 shift = vec2(0.0);
    float band = 0.0;
    float highlight = 0.0;
    if (animated) {
      float reach = clamp(size.x * 0.19, 65.0, 155.0);
      float nearX = (pixel.x - pointer.x) / reach;
      float nearY = (pixel.y - pointer.y) / 100.0;
      float influence = pointer.z * exp(-nearX * nearX - nearY * nearY);
      float bend = 27.0 * influence * (1.0 + 0.45 * nearX);
      float center = mix(-85.0, size.y + 85.0, phase);
      float distanceFromBand = pixel.y - center - bend;
      float bandDistance = distanceFromBand / 23.0;
      float highlightDistance = (distanceFromBand + 15.0) / 5.0;
      band = exp(-bandDistance * bandDistance);
      highlight = exp(-highlightDistance * highlightDistance);
      float serration = sin(floor(pixel.y / 3.0) * 1.7);
      shift.x = band * (2.0 + 1.75 * serration + 12.0 * influence);
      shift.y = -influence * band * 2.7;
    }
    vec3 color = sampleArt(pixel + shift);
    float separation = band * 2.4;
    color.r = sampleArt(pixel + shift + vec2(separation, 0.0)).r;
    color.b = sampleArt(pixel + shift - vec2(separation, 0.0)).b;
    if (useGrain) color = ditheredGrain(color, pixel);
    float scanline = 1.0 - smoothstep(0.25, 1.2, mod(pixel.y, 4.0));
    return color * (1.0 - scanline * 0.10 - band * 0.15) + highlight * 0.08;
  }

  void main() {
    vec2 pixel = vec2(uv.x, 1.0 - uv.y) * size;
    vec3 color = useCrt ? crtWave(pixel) : ditheredGrain(sampleArt(pixel), pixel);
    gl_FragColor = vec4(color, 1.0);
  }
`;

export function createRetroShader(
  canvas: HTMLCanvasElement,
  effect: Exclude<RetroEffect, "off">,
) {
  const gl = canvas.getContext("webgl", {
    antialias: false,
    depth: false,
    stencil: false,
    failIfMajorPerformanceCaveat: true,
  });
  if (!gl || gl.isContextLost()) return null;

  const program = createImageProgram(gl, fragmentSource);
  const triangle = gl.createBuffer();
  if (!program || !triangle) {
    gl.deleteProgram(program);
    gl.deleteBuffer(triangle);
    return null;
  }

  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, triangle);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "position");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  gl.uniform1i(gl.getUniformLocation(program, "artwork"), 0);
  gl.uniform1i(gl.getUniformLocation(program, "useCrt"), Number(effect !== "dithered-grain"));
  gl.uniform1i(gl.getUniformLocation(program, "useGrain"), Number(effect !== "crt-wave"));
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

  const size = gl.getUniformLocation(program, "size");
  const animated = gl.getUniformLocation(program, "animated");
  const phase = gl.getUniformLocation(program, "phase");
  const pointer = gl.getUniformLocation(program, "pointer");
  let texture: WebGLTexture | null = null;

  copyRetroFrame.set(canvas, (target) => {
    if (!texture || gl.isContextLost()) return false;
    // WebGL may discard the presented buffer. Replay the last frame with its
    // existing uniforms and copy it synchronously before returning to the browser.
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    target.drawImage(canvas, 0, 0);
    return true;
  });

  return {
    load(image: HTMLCanvasElement, width: number, height: number) {
      gl.deleteTexture(texture);
      texture = uploadImageTexture(gl, image);
      if (!texture) return false;
      canvas.width = image.width;
      canvas.height = image.height;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(size, width, height);
      return true;
    },
    draw(canAnimate: boolean, time: number, pointerX: number, pointerY: number, strength: number) {
      gl.uniform1i(animated, Number(canAnimate));
      gl.uniform1f(phase, time);
      gl.uniform3f(pointer, pointerX, pointerY, strength);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      copyRetroFrame.delete(canvas);
      gl.disableVertexAttribArray(position);
      gl.useProgram(null);
      gl.deleteTexture(texture);
      gl.deleteBuffer(triangle);
      gl.deleteProgram(program);
    },
  };
}
