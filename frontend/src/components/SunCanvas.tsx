import { useEffect, useRef } from "react";

// Hero background: a 3D sun (ray-cast sphere with moving surface) rising over
// still water. Plain WebGL, one full-screen triangle, no 3D library.

const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform float uRise;     // 0 = sun on the horizon, 1 = fully risen
uniform float uHorizon;  // horizon height, fraction of canvas height
uniform float uSunX;     // sun x, fraction of canvas width
uniform float uRadius;   // sun radius, fraction of canvas height

float hash(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}

float noise(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
                 mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
                 mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
}

float fbm(vec3 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p *= 2.03;
    a *= 0.5;
  }
  return v;
}

// Sky, sun and glow at point p (units: canvas heights, origin bottom-left).
vec3 scene(vec2 p, vec2 c, float r) {
  float h = uHorizon;
  float above = clamp((p.y - h) / (1.0 - h), 0.0, 1.0);

  // Sky: warm peach at the horizon, paper cream above. Warmer while low.
  vec3 paper = vec3(0.984, 0.961, 0.925);
  vec3 peach = mix(vec3(1.0, 0.70, 0.50), vec3(1.0, 0.84, 0.70), uRise);
  vec3 col = mix(peach, paper, smoothstep(0.0, 0.75, above));

  vec2 d2 = p - c;
  float dist = length(d2);

  // Glow around the sun.
  float edge = max(dist - r, 0.0);
  vec3 glowCol = vec3(1.0, 0.55, 0.22);
  col += glowCol * (0.55 * exp(-edge * 9.0) + 0.18 * exp(-edge * 2.2));

  // Sun body: a lit sphere with a slowly turning, boiling surface.
  if (dist < r * 1.02) {
    vec2 q = d2 / r;
    float z = sqrt(max(1.0 - dot(q, q), 0.0));
    vec3 n = vec3(q, z);

    float a = uTime * 0.06;
    mat2 rot = mat2(cos(a), -sin(a), sin(a), cos(a));
    vec3 sp = n;
    sp.xz = rot * sp.xz;
    float gran = fbm(sp * 5.0 + vec3(0.0, 0.0, uTime * 0.12));
    float spots = fbm(sp * 14.0 - vec3(uTime * 0.2));

    vec3 core = vec3(1.0, 0.86, 0.56);
    vec3 limb = vec3(0.95, 0.38, 0.10);
    vec3 sun = mix(limb, core, pow(z, 0.55));
    sun *= 0.92 + 0.16 * gran + 0.05 * spots;

    // Soft key light from the top left gives the sphere its depth.
    float light = max(dot(n, normalize(vec3(-0.45, 0.55, 0.7))), 0.0);
    sun += vec3(1.0, 0.92, 0.75) * pow(light, 6.0) * 0.35;

    float aa = smoothstep(r * 1.02, r * 0.985, dist);
    col = mix(col, sun, aa);
  }
  return col;
}

void main() {
  float aspect = uRes.x / uRes.y;
  vec2 p = gl_FragCoord.xy / uRes.y;
  float h = uHorizon;
  float r = uRadius;
  vec2 c = vec2(uSunX * aspect, h + mix(-0.35 * r, 0.42, uRise));

  vec3 col;
  if (p.y >= h) {
    col = scene(p, c, r);
    // The water hides the lower part of a sun that sits on the horizon.
  } else {
    // Water: mirror the sky with ripples that grow nearer the viewer.
    float depth = (h - p.y) / h;
    float wave = 0.6 * sin(p.y * 70.0 / (0.12 + depth) + uTime * 1.4)
               + 0.4 * sin(p.x * 9.0 + p.y * 45.0 - uTime * 0.9);
    vec2 m = vec2(p.x + wave * 0.0035 * (0.25 + depth), 2.0 * h - p.y);
    vec3 refl = scene(m, c, r);
    vec3 water = vec3(0.93, 0.87, 0.80);
    col = mix(refl, water, 0.35 + 0.45 * depth);
    // Thin bright lines where light catches the ripples.
    float lines = smoothstep(0.92, 1.0, sin(p.y * 420.0 / (0.2 + depth) + uTime * 0.8));
    float nearSun = exp(-abs(p.x - c.x) * 7.0);
    col += vec3(1.0, 0.75, 0.45) * lines * nearSun * 0.25;
  }

  // Horizon line.
  col *= 1.0 - 0.06 * exp(-abs(p.y - h) * 900.0);

  // Film grain, so the page feels printed, not rendered.
  float grain = hash(vec3(gl_FragCoord.xy, floor(uTime * 12.0))) - 0.5;
  col += grain * 0.025;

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

interface SunCanvasProps {
  horizon: number; // fraction of canvas height
}

export default function SunCanvas({ horizon }: SunCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false });
    if (!gl) return; // The CSS fallback under the canvas stays visible.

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

    const u = (name: string) => gl.getUniformLocation(prog, name);
    const uRes = u("uRes");
    const uTime = u("uTime");
    const uRise = u("uRise");
    const uHorizon = u("uHorizon");
    const uSunX = u("uSunX");
    const uRadius = u("uRadius");

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    let visible = true;
    let frame = 0;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
      gl!.viewport(0, 0, canvas.width, canvas.height);
    }

    function draw(now: number) {
      const t = (now - start) / 1000;
      // Sunrise on load (3 s, ease-out), then the scroll lifts it higher.
      const intro = reduceMotion ? 1 : 1 - Math.pow(1 - Math.min(t / 3, 1), 3);
      const scroll = Math.min(window.scrollY / canvas.clientHeight, 1);
      const narrow = canvas.clientWidth < 768;
      // On phones the text fills the width, so the sun rises past it, beside the name.
      const rise = narrow ? intro : intro * 0.55 + scroll * 0.45;

      gl!.uniform2f(uRes, canvas.width, canvas.height);
      gl!.uniform1f(uTime, reduceMotion ? 0 : t);
      gl!.uniform1f(uRise, rise);
      gl!.uniform1f(uHorizon, horizon);
      gl!.uniform1f(uSunX, narrow ? 0.78 : 0.72);
      gl!.uniform1f(uRadius, narrow ? 0.09 : 0.16);
      gl!.drawArrays(gl!.TRIANGLES, 0, 3);
    }

    function loop(now: number) {
      draw(now);
      frame = visible && !reduceMotion ? requestAnimationFrame(loop) : 0;
    }

    // Draw only while the hero is on screen.
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame) frame = requestAnimationFrame(loop);
    });
    io.observe(canvas);

    const onResize = () => {
      resize();
      draw(performance.now());
    };
    const onScroll = () => {
      if (reduceMotion) draw(performance.now());
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll, { passive: true });
    resize();
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
    };
  }, [horizon]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full"
    />
  );
}
