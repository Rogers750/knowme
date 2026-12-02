import { useEffect, useRef } from "react";

// Morning light over the page below the hero: slow light beams and swaying
// leaf shadows, as if the sun shines through a window with a tree outside.
// One fixed canvas, blended with multiply: white leaves the page as it is,
// a golden tint adds sunlight, darker values add shadow.

const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAG = `
precision mediump float;
uniform vec2 uRes;
uniform float uTime;
uniform float uScroll;    // page scroll, in viewport heights
uniform float uStrength;  // 0 = no light layer, 1 = full

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = p * 2.02 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

vec2 hash2(vec2 p) {
  return vec2(hash(p), hash(p + 17.31));
}

// Soft leaf shapes: one rotated, pointed ellipse per grid cell, each swaying
// on its own. "soft" widens the edge, like a shadow far from its leaf.
float leafField(vec2 p, float t, float soft) {
  vec2 id = floor(p);
  vec2 f = fract(p);
  float m = 0.0;
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 o = vec2(float(x), float(y));
      vec2 r = hash2(id + o);
      vec2 c = o + 0.5 + (r - 0.5) * 0.7;
      float a = r.x * 6.2831 + sin(t * 0.7 + r.y * 6.2831) * 0.12;
      vec2 d = f - c;
      d = mat2(cos(a), -sin(a), sin(a), cos(a)) * d;
      float len = 0.38 + 0.18 * r.y;
      float e = length(d / vec2(len, len * 0.42)) + abs(d.x) * 0.9;
      m = max(m, smoothstep(1.0 + soft, 1.0 - soft, e));
    }
  }
  return m;
}

void main() {
  // y down from the top-left, in viewport heights.
  vec2 uv = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uRes.y;
  float aspect = uRes.x / uRes.y;
  float t = uTime;

  // The light comes from the top right.
  vec2 corner = vec2(aspect, 0.0);
  float fromCorner = length((uv - corner) * vec2(0.8, 1.0));

  // The scroll moves the shadows a little, so they feel fixed to a window.
  vec2 w = uv + vec2(0.0, uScroll * 0.12);
  // Whole branches sway slowly in the wind.
  w += 0.012 * vec2(sin(t * 0.4 + w.y * 3.0), cos(t * 0.33 + w.x * 2.0));

  // Leaves grow in clusters (where the cluster noise is high), near the corner.
  float cluster = smoothstep(0.36, 0.58, fbm(w * 1.8 + 3.0));
  float near = smoothstep(1.4, 0.15, fromCorner);
  float soft = 0.35 + 0.4 * fromCorner;
  float leaves = leafField(w * 7.0, t, soft) * 0.8
               + leafField(w * 4.2 + 7.3, t * 0.8, soft) * 0.65;

  // Two thin branches that come in from the corner and carry the leaves.
  float branches = 0.0;
  for (int i = 0; i < 2; i++) {
    float fi = float(i);
    vec2 bd = normalize(vec2(-1.0, 0.55 + fi * 0.5));
    vec2 rel = w - corner;
    float along = dot(rel, bd);
    float side = dot(rel, vec2(-bd.y, bd.x)) - 0.05 * sin(along * 5.0 + fi * 2.0);
    float width = 0.007 * (1.0 - clamp(along / 1.1, 0.0, 1.0));
    float b = smoothstep(width + 0.006, width - 0.002, abs(side));
    branches = max(branches, b * step(0.0, along) * step(along, 1.1));
  }

  float shadow = clamp(max(leaves * cluster, branches), 0.0, 1.0) * near;

  // Light beams at an angle, slowly breathing.
  vec2 dir = normalize(vec2(-1.0, 0.75));
  float across = dot(uv - corner, vec2(-dir.y, dir.x));
  float beams = 0.5 + 0.5 * sin(across * 6.0 + fbm(vec2(across * 2.0, t * 0.04)) * 3.0);
  beams = pow(beams, 2.0) * smoothstep(1.8, 0.1, fromCorner);
  beams *= 0.8 + 0.2 * sin(t * 0.25);

  float glow = smoothstep(1.2, 0.0, fromCorner);

  // Multiply blend: white leaves the page as it is. Light = golden tint,
  // shadow = darker and a little cooler.
  float lit = clamp(glow * 0.45 + beams * 0.55 * (1.0 - shadow), 0.0, 1.0);
  vec3 col = mix(vec3(1.0), vec3(1.0, 0.88, 0.72), lit);
  col *= mix(vec3(1.0), vec3(0.70, 0.69, 0.73), shadow);

  col = mix(vec3(1.0), col, uStrength);
  gl_FragColor = vec4(col, 1.0);
}
`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.error(gl.getShaderInfoLog(s));
    return null;
  }
  return s;
}

const clamp01 = (v: number) => Math.min(Math.max(v, 0), 1);

export default function LightCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false });
    if (!gl) return;

    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return;
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.useProgram(prog);

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, "uRes");
    const uTime = gl.getUniformLocation(prog, "uTime");
    const uScroll = gl.getUniformLocation(prog, "uScroll");
    const uStrength = gl.getUniformLocation(prog, "uStrength");

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    let frame = 0;

    function resize() {
      // The light is soft, so half resolution is enough and keeps it cheap.
      canvas.width = Math.round(canvas.clientWidth * 0.5);
      canvas.height = Math.round(canvas.clientHeight * 0.5);
      gl!.viewport(0, 0, canvas.width, canvas.height);
    }

    // Full light between the hero and the night (contact) section.
    function strength() {
      const vh = window.innerHeight;
      const hero = document.getElementById("hero");
      const night = document.getElementById("contact");
      const fadeIn = hero ? clamp01((vh * 0.6 - hero.getBoundingClientRect().bottom) / (vh * 0.6)) : 1;
      const fadeOut = night ? clamp01(night.getBoundingClientRect().top / vh) : 1;
      return fadeIn * fadeOut;
    }

    function draw(now: number) {
      const s = strength();
      canvas.style.visibility = s > 0 ? "visible" : "hidden";
      if (s <= 0) return;
      gl!.uniform2f(uRes, canvas.width, canvas.height);
      gl!.uniform1f(uTime, reduceMotion ? 0 : (now - start) / 1000);
      gl!.uniform1f(uScroll, window.scrollY / window.innerHeight);
      gl!.uniform1f(uStrength, s);
      gl!.drawArrays(gl!.TRIANGLES, 0, 3);
    }

    function loop(now: number) {
      draw(now);
      frame = requestAnimationFrame(loop);
    }

    const onResize = () => {
      resize();
      draw(performance.now());
    };
    const onScroll = () => draw(performance.now());
    window.addEventListener("resize", onResize);
    if (reduceMotion) window.addEventListener("scroll", onScroll, { passive: true });
    resize();
    if (reduceMotion) draw(performance.now());
    else frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-20"
      style={{ mixBlendMode: "multiply", visibility: "hidden" }}
    />
  );
}
