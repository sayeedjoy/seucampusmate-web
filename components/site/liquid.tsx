'use client';

import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

const VERT = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
const FRAG = `precision highp float;varying vec2 v;uniform vec2 res;uniform float t,A,D;uniform vec3 pal[4];
float blob(vec2 p,vec2 c,float r){vec2 d=p-c;return exp(-dot(d,d)/(r*r));}
void main(){vec2 uv=vec2(v.x,1.-v.y);float a=res.x/res.y;vec2 p=vec2(uv.x*a,uv.y);
p+=.05*A*vec2(sin(p.y*2.2+t*1.3),cos(p.x*1.8-t));
float w=mix(1.,smoothstep(.95,.1,uv.y),D);vec3 c=pal[0];
c=mix(c,pal[1],blob(p,vec2(a*(.28+.12*A*sin(t*.7)),.22+.1*A*cos(t*.9)),.42)*.85*w);
c=mix(c,pal[2],blob(p,vec2(a*(.72+.1*A*cos(t*.6)),.3+.12*A*sin(t*.8)),.5)*.9*w);
c=mix(c,pal[3],blob(p,vec2(a*(.5+.2*A*sin(t*.5)),.08+.08*A*sin(t*1.1)),.38)*.8*w);
c=mix(c,pal[1],blob(p,vec2(a*(.85+.08*sin(t*.9)),.75+.1*cos(t*.7)),.3)*.35*(1.-D));
float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5)-.5;gl_FragColor=vec4(c+n/255.,1.);}`;

/** `fallback` is what shows without WebGL and until the first frame. */
const LOOKS = {
  day: {
    pal: ['#ffffff', '#8FE6CF', '#D3F3EA', '#C9E6F2'],
    speed: 0.5,
    amount: 1.9,
    drift: 1,
    fallback:
      'bg-[radial-gradient(60%_50%_at_25%_10%,#A9ECDA,transparent),radial-gradient(60%_50%_at_75%_15%,#D3F3EA,transparent)]',
  },
  night: {
    pal: ['#061512', '#0E6B5C', '#0A3F36', '#2FA88D'],
    speed: 0.18,
    amount: 1,
    drift: 0,
    fallback:
      'bg-[radial-gradient(60%_50%_at_30%_15%,#0E6B5C,transparent),radial-gradient(60%_60%_at_70%_30%,#0A3F36,transparent),#061512]',
  },
};

/** Slow liquid gradient. Rendered at half resolution, initialized only when near the viewport, and paused while off screen. */
export function Liquid({ look, className }: { look: keyof typeof LOOKS; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let disposed = false;
    let raf = 0;
    let initTimer = 0;
    let gl: WebGLRenderingContext | null = null;
    let uT: WebGLUniformLocation | null = null;
    let uRes: WebGLUniformLocation | null = null;
    let ro: ResizeObserver | null = null;
    let visible = false;
    const { pal, speed, amount, drift } = LOOKS[look];
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const draw = (now: number) => {
      if (!gl || !uT) return;
      gl.uniform1f(uT, still ? 2 : (now / 1000) * speed);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const loop = (now: number) => {
      draw(now);
      raf = requestAnimationFrame(loop);
    };

    const init = () => {
      if (disposed || gl) return;
      const ctx = canvas.getContext('webgl', {
        antialias: false,
        alpha: false,
        powerPreference: 'low-power',
      });
      if (!ctx) return;
      const program = ctx.createProgram();
      if (!program) return;
      for (const [type, src] of [
        [ctx.VERTEX_SHADER, VERT],
        [ctx.FRAGMENT_SHADER, FRAG],
      ] as const) {
        const s = ctx.createShader(type)!;
        ctx.shaderSource(s, src);
        ctx.compileShader(s);
        ctx.attachShader(program, s);
      }
      ctx.linkProgram(program);
      if (!ctx.getProgramParameter(program, ctx.LINK_STATUS)) return;
      gl = ctx;
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(gl.getAttribLocation(program, 'p'));
      gl.vertexAttribPointer(gl.getAttribLocation(program, 'p'), 2, gl.FLOAT, false, 0, 0);
      const at = (name: string) => gl!.getUniformLocation(program, name);
      gl.uniform1f(at('A'), amount);
      gl.uniform1f(at('D'), drift);
      gl.uniform3fv(
        at('pal'),
        pal.flatMap((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)),
      );
      uT = at('t');
      uRes = at('res');
      const syncSize = () => {
        if (!gl || !uRes) return;
        canvas.width = Math.max(1, Math.round(canvas.clientWidth / 2));
        canvas.height = Math.max(1, Math.round(canvas.clientHeight / 2));
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(uRes, canvas.width, canvas.height);
        draw(performance.now());
      };
      ro = new ResizeObserver(syncSize);
      ro.observe(canvas);
      syncSize();
      if (visible && !still) raf = requestAnimationFrame(loop);
    };

    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        cancelAnimationFrame(raf);
        if (visible) {
          if (!gl && !initTimer) {
            if (typeof window.requestIdleCallback === 'function') {
              initTimer = window.requestIdleCallback(init, { timeout: 600 });
            } else {
              initTimer = window.setTimeout(init, 200);
            }
          } else if (gl && !still) {
            raf = requestAnimationFrame(loop);
          }
        }
      },
      { rootMargin: '200px 0px' },
    );
    io.observe(canvas);
    return () => {
      disposed = true;
      if (typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(initTimer);
      }
      window.clearTimeout(initTimer);
      cancelAnimationFrame(raf);
      ro?.disconnect();
      io.disconnect();
    };
  }, [look]);
  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 size-full',
        LOOKS[look].fallback,
        className,
      )}
    />
  );
}
