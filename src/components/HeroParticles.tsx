'use client';

import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';

type Particle = {
  x: number; y: number; vx: number; vy: number;
  depth: number; red: boolean; orbit: boolean; angle: number; radius: number;
};
type Ripple = { x: number; y: number; radius: number };

/** Decorative canvas adapted from the molecular banner on the WordPress site. */
export default function HeroParticles() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const hero = canvas?.closest<HTMLElement>('.hero');
    const context = canvas?.getContext('2d');
    if (!canvas || !hero || !context) return;
    const ctx = context;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const still = paused || reducedMotion || media.matches;
    hero.dataset.motion = still ? 'paused' : 'running';

    let width = 0;
    let height = 0;
    let core = { x: 0, y: 0, radius: 100 };
    let particles: Particle[] = [];
    let ripples: Ripple[] = [];
    let frameId = 0;
    let previousTime = 0;
    let elapsed = 0;
    let visible = false;
    let disposed = false;
    const pointer = { x: 0, y: 0, active: false };
    const random = (min: number, max: number) => min + Math.random() * (max - min);

    function resize() {
      if (!hero || !canvas) return;
      const bounds = hero.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      const previousWidth = width;
      const previousHeight = height;
      width = bounds.width;
      height = bounds.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const logo = hero.querySelector('.core')?.getBoundingClientRect();
      core = logo ? {
        x: logo.left - bounds.left + logo.width / 2,
        y: logo.top - bounds.top + logo.height / 2,
        radius: Math.max(logo.width, logo.height) / 2 + 25,
      } : { x: width * .75, y: height / 2, radius: 100 };
      const count = width < 650 ? 38 : Math.min(105, Math.max(45, Math.round(width * height / 10500)));
      particles = Array.from({ length: count }, (_, i) => {
        const existing = particles[i];
        if (existing && previousWidth && previousHeight) {
          return { ...existing, x: existing.x * width / previousWidth, y: existing.y * height / previousHeight };
        }
        const orbit = i % 3 === 0;
        const angle = random(0, Math.PI * 2);
        const radius = random(1.1, 1.9);
        return {
          x: orbit ? core.x + Math.cos(angle) * core.radius * radius : random(0, width),
          y: orbit ? core.y + Math.sin(angle) * core.radius * radius : random(0, height),
          vx: random(-.18, .18), vy: random(-.18, .18),
          depth: random(.35, 1), red: i % 6 === 0, orbit, angle, radius,
        };
      });
      ripples = [];
      draw();
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      const distance = width < 650 ? 100 : 140;
      if (pointer.active && !still) {
        const glow = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 180);
        glow.addColorStop(0, 'rgba(229,15,0,.10)');
        glow.addColorStop(1, 'rgba(229,15,0,0)');
        ctx.fillStyle = glow;
        ctx.fillRect(pointer.x - 180, pointer.y - 180, 360, 360);
      }
      particles.forEach((a, index) => {
        for (let j = index + 1; j < particles.length; j++) {
          const b = particles[j];
          const separation = Math.hypot(a.x - b.x, a.y - b.y);
          if (separation >= distance) continue;
          const hot = (pointer.active && Math.hypot(a.x - pointer.x, a.y - pointer.y) < 170)
            || Math.hypot(a.x - core.x, a.y - core.y) < core.radius * 1.8;
          const alpha = (1 - separation / distance) * Math.min(a.depth, b.depth) * (hot ? .45 : .19);
          ctx.strokeStyle = `rgba(${hot ? '229,15,0' : '255,255,255'},${alpha})`;
          ctx.lineWidth = .8;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
        const radius = .7 + a.depth * 1.3;
        ctx.fillStyle = a.red ? 'rgba(229,15,0,.8)' : `rgba(255,255,255,${.18 + a.depth * .35})`;
        ctx.beginPath();
        ctx.arc(a.x, a.y, radius, 0, Math.PI * 2);
        ctx.fill();
        if (a.red) {
          ctx.strokeStyle = 'rgba(229,15,0,.22)';
          ctx.beginPath();
          ctx.arc(a.x, a.y, radius * 3.5, 0, Math.PI * 2);
          ctx.stroke();
        }
      });
      for (const ripple of ripples) {
        ctx.strokeStyle = `rgba(229,15,0,${(1 - ripple.radius / 220) * .3})`;
        ctx.beginPath();
        ctx.arc(ripple.x, ripple.y, ripple.radius, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    function frame(now: number) {
      frameId = 0;
      if (disposed || !visible || document.hidden || still) return;
      // Limit drawing to roughly 30 fps, including on high refresh rate displays.
      if (previousTime && now - previousTime < 32) {
        frameId = requestAnimationFrame(frame);
        return;
      }
      const dt = previousTime ? Math.min((now - previousTime) / 16.67, 3) : 1;
      previousTime = now;
      elapsed += dt;
      for (const particle of particles) {
        if (particle.orbit) {
          const angle = particle.angle + elapsed * .0015;
          particle.x += (core.x + Math.cos(angle) * core.radius * particle.radius - particle.x) * .012 * dt;
          particle.y += (core.y + Math.sin(angle) * core.radius * particle.radius * .8 - particle.y) * .012 * dt;
        } else {
          particle.x += particle.vx * dt;
          particle.y += particle.vy * dt;
        }
        if (pointer.active) {
          const dx = particle.x - pointer.x;
          const dy = particle.y - pointer.y;
          const length = Math.hypot(dx, dy);
          if (length > 0 && length < 125) {
            const force = (1 - length / 125) ** 2 * dt;
            particle.x += dx / length * force * 2;
            particle.y += dy / length * force * 2;
          }
        }
        if (particle.x < -30) particle.x = width + 30;
        if (particle.x > width + 30) particle.x = -30;
        if (particle.y < -30) particle.y = height + 30;
        if (particle.y > height + 30) particle.y = -30;
      }
      ripples = ripples.filter(ripple => (ripple.radius += 3 * dt) < 220);
      draw();
      frameId = requestAnimationFrame(frame);
    }

    function sync() {
      cancelAnimationFrame(frameId);
      frameId = 0;
      previousTime = 0;
      hero!.dataset.motion = still || !visible || document.hidden ? 'paused' : 'running';
      if (!still && visible && !document.hidden) frameId = requestAnimationFrame(frame);
    }
    function move(event: PointerEvent) {
      if (still || event.pointerType !== 'mouse') return;
      const bounds = hero!.getBoundingClientRect();
      pointer.x = event.clientX - bounds.left;
      pointer.y = event.clientY - bounds.top;
      pointer.active = true;
    }
    function leave() { pointer.active = false; }
    function ripple(event: PointerEvent) {
      if (still || (event.target instanceof Element && event.target.closest('a, button'))) return;
      const bounds = hero!.getBoundingClientRect();
      ripples.push({ x: event.clientX - bounds.left, y: event.clientY - bounds.top, radius: 0 });
      ripples = ripples.slice(-4);
    }

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(hero);
    const intersectionObserver = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    intersectionObserver.observe(hero);
    document.addEventListener('visibilitychange', sync);
    hero.addEventListener('pointermove', move, { passive: true });
    hero.addEventListener('pointerleave', leave);
    hero.addEventListener('pointerdown', ripple, { passive: true });
    resize();
    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener('visibilitychange', sync);
      hero.removeEventListener('pointermove', move);
      hero.removeEventListener('pointerleave', leave);
      hero.removeEventListener('pointerdown', ripple);
      delete hero.dataset.motion;
    };
  }, [paused, reducedMotion]);

  return <>
    <canvas ref={canvasRef} className="hero-particles" aria-hidden="true" />
    {!reducedMotion && <button type="button" className="motion-toggle" onClick={() => setPaused(value => !value)} aria-label={paused ? 'Retomar animação do banner' : 'Pausar animação do banner'}>
      {paused ? <Play size={13} aria-hidden="true" /> : <Pause size={13} aria-hidden="true" />}
      {paused ? 'Retomar animação' : 'Pausar animação'}
    </button>}
  </>;
}
