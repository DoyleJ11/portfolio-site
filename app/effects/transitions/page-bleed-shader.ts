import { createImageProgram, uploadImageTexture } from "../image-shader";
import lumaDissolve from "./luma-dissolve.frag?raw";
import { transitionStyles, type TransitionStyle } from "./transition-style";

const legacyFragmentSource = `
  #ifdef GL_FRAGMENT_PRECISION_HIGH
    precision highp float;
  #else
    precision mediump float;
  #endif

  uniform sampler2D outgoing;
  uniform vec2 resolution;
  uniform float progress;
  varying vec2 uv;

  float hash(vec2 cell) {
    vec3 key = fract(vec3(cell.xyx) * 0.1031);
    key += dot(key, key.yzx + 33.33);
    return fract((key.x + key.y) * key.z);
  }

  float noise(vec2 point) {
    vec2 cell = floor(point);
    vec2 fraction = fract(point);
    vec2 weight = fraction * fraction * (3.0 - 2.0 * fraction);
    return mix(
      mix(hash(cell), hash(cell + vec2(1.0, 0.0)), weight.x),
      mix(hash(cell + vec2(0.0, 1.0)), hash(cell + vec2(1.0, 1.0)), weight.x),
      weight.y
    );
  }

  void main() {
    if (progress <= 0.0) {
      vec4 startPixel = texture2D(outgoing, uv);
      gl_FragColor = vec4(startPixel.rgb * startPixel.a, startPixel.a);
      return;
    }

    float threshold = mix(-0.10, 1.18, progress);

    // Large sections open from the upper right. A few lower pockets hold longer.
    float drift = noise(uv * vec2(6.0, 5.0) + 3.0) - 0.5;
    float patchNoise = noise((uv + drift * 0.10) * vec2(13.0, 8.0) + 4.0);
    float pocket = 1.0 - smoothstep(0.08, 0.32, distance(uv, vec2(0.39, 0.26)));
    float field = 0.25 * (1.0 - uv.x) + 0.16 * (1.0 - uv.y)
      + 0.48 * patchNoise + 0.08 * noise(uv * vec2(53.0, 34.0))
      + 0.22 * pocket * smoothstep(0.38, 0.77, patchNoise);

    // Move old pixels at the edge of the reveal while the rest of the image holds.
    float gap = field - threshold;
    float fringe = 1.0 - smoothstep(0.012, 0.11, abs(gap));
    float blockSize = max(2.0, floor(resolution.y / 155.0));
    vec2 blocks = floor(uv * resolution / blockSize);
    float row = hash(vec2(floor(uv.x * 15.0), blocks.y));
    float column = hash(vec2(blocks.x, floor(uv.y * 17.0)));
    float retention = smoothstep(
      -0.048,
      0.045,
      gap + fringe * (row - 0.5) * 0.043
    );
    if (retention <= 0.001) {
      gl_FragColor = vec4(0.0);
      return;
    }

    vec4 oldPixel = texture2D(outgoing, uv);
    if (fringe > 0.001) {
      vec2 horizontal = vec2(0.012 + 0.13 * row * row, 0.004);
      vec2 vertical = vec2(0.008, 0.012 + 0.085 * column * column);
      vec2 direction = mix(vertical, horizontal, smoothstep(0.28, 0.60, patchNoise));
      vec2 pulled = uv - direction * fringe;
      vec2 snapped = (floor(pulled * resolution / blockSize) + 0.5)
        * blockSize / resolution;
      oldPixel = mix(oldPixel, texture2D(outgoing, snapped), fringe);
    }

    // Offset the ink in short pixel runs across matching cream margins.
    float inkBlock = hash(floor(blocks * vec2(0.5, 1.0)) + vec2(29.0, 41.0));
    float inkGap = gap - 0.014 + (inkBlock - 0.5) * 0.044;
    float trace = (1.0 - smoothstep(0.004, 0.045, abs(inkGap)))
      * mix(0.48, 1.0, inkBlock);
    float traceTime = smoothstep(0.07, 0.20, progress)
      * (1.0 - smoothstep(0.82, 0.98, progress));
    oldPixel.rgb *= mix(vec3(1.0), vec3(0.86, 0.72, 0.82), 0.60 * trace * traceTime);

    float alpha = oldPixel.a * retention;
    gl_FragColor = vec4(oldPixel.rgb * alpha, alpha);
  }
`;

/**
 * Paints the outgoing frame over a live route. Cleanup is idempotent and silent.
 * The finish callback also runs if the graphics context is lost during playback.
 */
export function startPageBleedShader(
  output: HTMLCanvasElement,
  outgoing: CanvasImageSource,
  style: TransitionStyle,
  onFinish: () => void,
  revealMap: HTMLCanvasElement | null,
): (() => void) | null {
  if (!output.width || !output.height) return null;
  const durationMs = transitionStyles[style].duration;
  const isDissolve = style === "luma-dissolve";

  let gl: WebGLRenderingContext | null;
  try {
    gl = output.getContext("webgl", {
      alpha: true,
      antialias: false,
      depth: false,
      failIfMajorPerformanceCaveat: true,
      premultipliedAlpha: true,
      stencil: false,
    });
  } catch {
    return null;
  }
  if (!gl || gl.isContextLost()) return null;

  const program = createImageProgram(gl, isDissolve ? lumaDissolve : legacyFragmentSource);
  if (!program) return null;

  const buffer = gl.createBuffer();
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  const outgoingTexture = uploadImageTexture(gl, outgoing);
  const mapTexture = revealMap && uploadImageTexture(gl, revealMap, gl.TEXTURE1);
  if (!buffer || !outgoingTexture || (isDissolve && !mapTexture)) {
    gl.deleteBuffer(buffer);
    gl.deleteTexture(outgoingTexture);
    gl.deleteTexture(mapTexture);
    gl.deleteProgram(program);
    return null;
  }

  gl.useProgram(program);
  const position = gl.getAttribLocation(program, "position");
  const progress = gl.getUniformLocation(program, "progress");
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  gl.uniform1i(gl.getUniformLocation(program, "outgoing"), 0);
  if (mapTexture) gl.uniform1i(gl.getUniformLocation(program, "revealMap"), 1);
  gl.uniform2f(gl.getUniformLocation(program, "resolution"), gl.drawingBufferWidth, gl.drawingBufferHeight);
  gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
  gl.clearColor(0, 0, 0, 0);

  let frame = 0;
  let stopped = false;

  function cleanup() {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(frame);
    output.removeEventListener("webglcontextlost", finish);
    if (!gl || gl.isContextLost()) return;

    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.disableVertexAttribArray(position);
    gl.useProgram(null);
    gl.deleteBuffer(buffer);
    gl.deleteTexture(outgoingTexture);
    gl.deleteTexture(mapTexture);
    gl.deleteProgram(program);
  }

  function finish() {
    if (stopped) return;
    cleanup();
    onFinish();
  }

  gl.uniform1f(progress, 0);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  if (gl.getError() !== gl.NO_ERROR) {
    cleanup();
    return null;
  }

  const started = performance.now();
  output.addEventListener("webglcontextlost", finish);
  const context = gl;
  const draw = (now: number) => {
    const elapsed = Math.max(0, now - started);
    if (elapsed >= durationMs) {
      finish();
      return;
    }

    context.uniform1f(progress, elapsed / durationMs);
    context.drawArrays(context.TRIANGLES, 0, 3);
    frame = requestAnimationFrame(draw);
  };

  frame = requestAnimationFrame(draw);
  return cleanup;
}
