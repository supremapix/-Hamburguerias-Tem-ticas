import { useEffect, useRef } from 'react';

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decay: number;
  color: string;
  rotation: number;
  vRot: number;
  shape: 'diamond' | 'circle' | 'ring';
}

interface RippleRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
}

interface MagneticState {
  el: HTMLElement;
  currentX: number;
  currentY: number;
  targetX: number;
  targetY: number;
  strength: number;
}

const BUTTON_SELECTOR =
  'button:not(:disabled), a[class*="bg-"], a[class*="border"], a[class*="rounded-"], [data-float-btn="true"]';
const MAGNETIC_SELECTOR =
  '[data-float-btn="true"], a[class*="bg-bf-yellow"], button[class*="bg-bf-yellow"], a[class*="bg-bf-black"], button[class*="bg-bf-black"], a[class*="bg-bf-red"], button[class*="bg-bf-red"]';

const SPARK_COLORS = ['#FFB800', '#FFD54F', '#E63946', '#FFFFFF', '#F59E00'];

/**
 * Global JavaScript animation engine for floating buttons and interactive buttons site-wide:
 * - Elastic magnetic cursor pull (RAF spring interpolation)
 * - Cursor-tracking golden cinema spotlight glint (--bf-mx / --bf-my)
 * - Click shockwave ripple + micro-sparkle canvas burst (0% CPU when idle)
 */
export default function ButtonEffectsEngine() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReduced = reducedQuery.matches;

    const handleMotionChange = (e: MediaQueryListEvent) => {
      prefersReduced = e.matches;
    };
    reducedQuery.addEventListener('change', handleMotionChange);

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d') ?? null;
    const sparks: SparkParticle[] = [];
    const ripples: RippleRing[] = [];
    const magnetics = new Map<HTMLElement, MagneticState>();
    let activeTarget: HTMLElement | null = null;
    let rafId: number | null = null;

    const resizeCanvas = () => {
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas, { passive: true });

    const ensureLoop = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(tick);
    };

    const tick = () => {
      rafId = null;
      let needsNextFrame = false;

      // 1. Update magnetic spring interpolation for floating & CTA buttons
      magnetics.forEach((state, el) => {
        if (!document.body.contains(el)) {
          magnetics.delete(el);
          return;
        }
        state.currentX += (state.targetX - state.currentX) * 0.18;
        state.currentY += (state.targetY - state.currentY) * 0.18;

        const isSettled =
          Math.abs(state.currentX - state.targetX) < 0.08 &&
          Math.abs(state.currentY - state.targetY) < 0.08 &&
          state.targetX === 0 &&
          state.targetY === 0;

        if (isSettled) {
          el.style.removeProperty('--bf-mag-x');
          el.style.removeProperty('--bf-mag-y');
          el.classList.remove('bf-js-magnetic-active');
          magnetics.delete(el);
        } else {
          el.style.setProperty('--bf-mag-x', `${state.currentX.toFixed(2)}px`);
          el.style.setProperty('--bf-mag-y', `${state.currentY.toFixed(2)}px`);
          needsNextFrame = true;
        }
      });

      // 2. Render click ripples & micro-sparks on the overlay canvas
      if (ctx && canvas) {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

        for (let i = ripples.length - 1; i >= 0; i--) {
          const r = ripples[i];
          r.radius += (r.maxRadius - r.radius) * 0.2;
          r.alpha -= 0.045;
          if (r.alpha <= 0.01) {
            ripples.splice(i, 1);
            continue;
          }
          ctx.save();
          ctx.beginPath();
          ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
          ctx.strokeStyle = r.color;
          ctx.globalAlpha = Math.max(0, r.alpha);
          ctx.lineWidth = 2.5;
          ctx.stroke();
          ctx.restore();
          needsNextFrame = true;
        }

        for (let i = sparks.length - 1; i >= 0; i--) {
          const p = sparks[i];
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.14; // gentle gravity
          p.vx *= 0.96;
          p.vy *= 0.96;
          p.rotation += p.vRot;
          p.alpha -= p.decay;

          if (p.alpha <= 0.01) {
            sparks.splice(i, 1);
            continue;
          }

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.globalAlpha = Math.max(0, p.alpha);
          ctx.fillStyle = p.color;

          if (p.shape === 'diamond') {
            ctx.beginPath();
            ctx.moveTo(0, -p.size);
            ctx.lineTo(p.size * 0.65, 0);
            ctx.lineTo(0, p.size);
            ctx.lineTo(-p.size * 0.65, 0);
            ctx.closePath();
            ctx.fill();
          } else {
            ctx.beginPath();
            ctx.arc(0, 0, p.size * 0.55, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
          needsNextFrame = true;
        }
      }

      if (needsNextFrame) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const resetElement = (el: HTMLElement | null) => {
      if (!el) return;
      el.classList.remove('bf-js-glint-active');
      const state = magnetics.get(el);
      if (state) {
        state.targetX = 0;
        state.targetY = 0;
        ensureLoop();
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (prefersReduced || e.pointerType === 'touch') return;
      const target = (e.target as HTMLElement | null)?.closest(BUTTON_SELECTOR) as HTMLElement | null;

      if (activeTarget && activeTarget !== target) {
        resetElement(activeTarget);
      }
      activeTarget = target;
      if (!target) return;

      const rect = target.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      // Cursor-tracking golden glint coordinates
      const localX = e.clientX - rect.left;
      const localY = e.clientY - rect.top;
      target.style.setProperty('--bf-mx', `${localX.toFixed(1)}px`);
      target.style.setProperty('--bf-my', `${localY.toFixed(1)}px`);
      target.classList.add('bf-js-glint-active');

      // Magnetic elastic pull for floating & primary CTA buttons
      if (target.matches(MAGNETIC_SELECTOR)) {
        const isFloat = target.getAttribute('data-float-btn') === 'true';
        const strength = isFloat ? 9 : 5;
        const normX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        const normY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

        let state = magnetics.get(target);
        if (!state) {
          state = {
            el: target,
            currentX: 0,
            currentY: 0,
            targetX: 0,
            targetY: 0,
            strength,
          };
          magnetics.set(target, state);
          target.classList.add('bf-js-magnetic-active');
        }
        state.targetX = normX * state.strength;
        state.targetY = normY * state.strength;
        ensureLoop();
      }
    };

    const handlePointerOut = (e: PointerEvent) => {
      if (!activeTarget) return;
      const related = e.relatedTarget as Node | null;
      if (!related || !activeTarget.contains(related)) {
        resetElement(activeTarget);
        activeTarget = null;
      }
    };

    const handleClick = (e: MouseEvent) => {
      if (prefersReduced) return;
      const target = (e.target as HTMLElement | null)?.closest(BUTTON_SELECTOR) as HTMLElement | null;
      if (!target) return;

      const rect = target.getBoundingClientRect();
      const originX = e.clientX || rect.left + rect.width / 2;
      const originY = e.clientY || rect.top + rect.height / 2;

      // Tactile JS spring press animation on the clicked button
      target.classList.remove('bf-js-click-pop');
      // Force reflow so rapid clicks re-trigger cleanly
      void target.offsetWidth;
      target.classList.add('bf-js-click-pop');
      window.setTimeout(() => target.classList.remove('bf-js-click-pop'), 340);

      // Expanding golden cinema ripple ring
      ripples.push({
        x: originX,
        y: originY,
        radius: 6,
        maxRadius: target.getAttribute('data-float-btn') === 'true' ? 54 : 42,
        alpha: 0.72,
        color: '#FFB800',
      });

      // Micro-sparkle particle burst
      const count = target.getAttribute('data-float-btn') === 'true' ? 14 : 9;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
        const speed = 2.2 + Math.random() * 3.4;
        sparks.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.8,
          size: 3 + Math.random() * 3.5,
          alpha: 0.95,
          decay: 0.028 + Math.random() * 0.018,
          color: SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)],
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.25,
          shape: i % 2 === 0 ? 'diamond' : 'circle',
        });
      }

      ensureLoop();
    };

    document.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('pointerout', handlePointerOut, { passive: true });
    document.addEventListener('click', handleClick, { passive: true });

    return () => {
      reducedQuery.removeEventListener('change', handleMotionChange);
      window.removeEventListener('resize', resizeCanvas);
      document.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerout', handlePointerOut);
      document.removeEventListener('click', handleClick);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      magnetics.forEach((_, el) => {
        el.style.removeProperty('--bf-mag-x');
        el.style.removeProperty('--bf-mag-y');
        el.classList.remove('bf-js-magnetic-active');
      });
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[110] h-full w-full"
    />
  );
}
