precision mediump float;

uniform sampler2D outgoing;
uniform sampler2D revealMap;
uniform float progress;
varying vec2 uv;

void main() {
  vec4 old = texture2D(outgoing, uv);
  const vec3 luma = vec3(0.299, 0.587, 0.114);
  // Highlights in the new scene arrive first. Dark ink in the old scene
  // survives a little longer, so both silhouettes read during the overlap.
  float signal = dot(mix(texture2D(revealMap, uv).rgb, old.rgb, 0.22), luma);
  float threshold = 1.02 - 1.04 * progress * (0.6 + 0.4 * progress);
  float alpha = old.a * clamp((threshold - signal) * 48.0 + 0.5, 0.0, 1.0);
  gl_FragColor = vec4(old.rgb * alpha, alpha);
}
