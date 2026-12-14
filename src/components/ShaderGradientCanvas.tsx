import React, { useEffect, useRef } from 'react';
import { useReducedMotionPref } from '@/hooks/useReducedMotion';

interface ShaderGradientCanvasProps {
  className?: string;
  intensity?: number;
  variant?: 'rose-amber' | 'molten-gold' | 'plum-mist';
}

const VERTEX_SHADER = `
  attribute vec2 a_position;
  void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;
  uniform vec2 u_resolution;
  uniform float u_time;
  uniform float u_intensity;
  uniform float u_variant;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / max(u_resolution.xy, vec2(1.0));
    float aspect = u_resolution.x / max(u_resolution.y, 1.0);
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

    float t = u_time * 0.35;
    float n1 = noise(p * 2.4 + vec2(t, -t * 0.7));
    float n2 = noise(p * 4.2 - vec2(t * 0.8, t * 0.5) + n1 * 1.3);
    float ribbon = sin((p.x * 2.8 + p.y * 2.1) + n2 * 4.2 + t * 1.4) * 0.5 + 0.5;

    vec3 cDark = vec3(0.051, 0.039, 0.043);    // #0D0A0B
    vec3 cPlum = vec3(0.165, 0.110, 0.145);    // #2A1C25
    vec3 cRose = vec3(1.000, 0.420, 0.545);    // #FF6B8B
    vec3 cAmber = vec3(0.984, 0.749, 0.141);   // #FBBF24

    if (u_variant > 0.5 && u_variant < 1.5) {
      // Molten gold bias
      cRose = vec3(0.95, 0.56, 0.22);
    } else if (u_variant >= 1.5) {
      // Deep plum mist
      cAmber = vec3(0.75, 0.42, 0.62);
    }

    vec3 col = mix(cDark, cPlum, smoothstep(0.15, 0.85, n1));
    col = mix(col, cRose, pow(ribbon, 2.2) * 0.65 * u_intensity);
    col = mix(col, cAmber, pow(n2, 2.6) * 0.62 * u_intensity);

    // Subtle ShaderGradient tactile grain
    float grain = (hash(gl_FragCoord.xy + fract(u_time) * 100.0) - 0.5) * 0.075;
    col += grain;

    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  }
`;

export const ShaderGradientCanvas: React.FC<ShaderGradientCanvasProps> = ({
  className = '',
  intensity = 1.0,
  variant = 'rose-amber',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { reducedMotion } = useReducedMotionPref();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', { antialias: false, depth: false, stencil: false });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;

    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(prog, 'a_position');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const resLoc = gl.getUniformLocation(prog, 'u_resolution');
    const timeLoc = gl.getUniformLocation(prog, 'u_time');
    const intLoc = gl.getUniformLocation(prog, 'u_intensity');
    const varLoc = gl.getUniformLocation(prog, 'u_variant');

    const variantNum = variant === 'molten-gold' ? 1.0 : variant === 'plum-mist' ? 2.0 : 0.0;

    const resize = () => {
      if (!canvas) return;
      // Render shader gradient at 0.5x resolution for silky-smooth 60fps performance
      const scale = 0.5;
      const w = Math.max(1, Math.floor(canvas.clientWidth * scale));
      const h = Math.max(1, Math.floor(canvas.clientHeight * scale));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    let rafId = 0;
    let isVisible = true;
    const start = performance.now();

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.01 }
    );
    observer.observe(canvas);

    const render = (now: number) => {
      if (isVisible) {
        resize();
        const elapsed = reducedMotion ? 2.4 : (now - start) * 0.001;
        gl.uniform2f(resLoc, canvas.width, canvas.height);
        gl.uniform1f(timeLoc, elapsed);
        gl.uniform1f(intLoc, intensity);
        gl.uniform1f(varLoc, variantNum);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }
      if (!reducedMotion) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', resize);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [intensity, variant, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none block h-full w-full ${className}`}
    />
  );
};
