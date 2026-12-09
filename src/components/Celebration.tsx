import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Film, Heart, Sparkles, Trophy, X } from 'lucide-react';

type PartySource = 'whatsapp' | 'cardapio';

interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  color: string;
  rotation: number;
  vRot: number;
  wobble: number;
  wobbleSpeed: number;
  alpha: number;
  decay: number;
  shape: 'ribbon' | 'star' | 'circle' | 'ticket';
}

const PARTY_COLORS = ['#FFB800', '#FFD54F', '#E63946', '#FFFFFF', '#FF6B35', '#25D366'];
const STORAGE_KEY = 'bf_pending_party_return';

function detectPartySource(target: HTMLElement | null): PartySource | null {
  if (!target) return null;
  const interactive = target.closest('a, button') as HTMLElement | null;
  if (!interactive) return null;

  // Never re-trigger from inside the celebration overlay itself
  if (interactive.closest('[data-celebration-root="true"]')) return null;

  const explicit = interactive.getAttribute('data-party-trigger');
  if (explicit === 'whatsapp' || explicit === 'cardapio') return explicit;

  const href = (interactive.getAttribute('href') || '').toLowerCase();
  const text = `${interactive.textContent || ''} ${interactive.getAttribute('aria-label') || ''}`.toLowerCase();

  // WhatsApp & direct order detection
  if (
    href.includes('wa.me') ||
    href.includes('whatsapp.com') ||
    href.includes('whatsapp') ||
    interactive.classList.contains('order-button-track') ||
    text.includes('whatsapp') ||
    text.includes('peça seu lanche') ||
    text.includes('pedir agora') ||
    text.includes('reservar mesa')
  ) {
    return 'whatsapp';
  }

  // Cardápio / Menu detection
  if (
    href.includes('#menu') ||
    href.includes('#karate-burgers') ||
    href.includes('cardapio') ||
    href.includes('chefware.com.br') ||
    text.includes('cardápio') ||
    text.includes('cardapio') ||
    text.includes('karatê burgers') ||
    text.includes('ver os 4') ||
    text.includes('combos & rodízio')
  ) {
    return 'cardapio';
  }

  return null;
}

export default function Celebration() {
  const [returnModalSource, setReturnModalSource] = useState<PartySource | null>(null);
  const [clickToast, setClickToast] = useState<{ id: number; source: PartySource } | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<ConfettiParticle[]>([]);
  const rafRef = useRef<number | null>(null);
  const wasAwayRef = useRef(false);
  const modalTimeoutRef = useRef<number | null>(null);
  const toastTimeoutRef = useRef<number | null>(null);
  const waveTimeoutsRef = useRef<number[]>([]);
  const prefersReducedRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    prefersReducedRef.current = reducedQuery.matches;
    const handleMotionChange = (e: MediaQueryListEvent) => {
      prefersReducedRef.current = e.matches;
    };
    reducedQuery.addEventListener('change', handleMotionChange);

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d') ?? null;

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

    const drawStar = (c: CanvasRenderingContext2D, r: number) => {
      c.beginPath();
      for (let i = 0; i < 5; i++) {
        const outerAngle = ((i * 72 - 90) * Math.PI) / 180;
        const innerAngle = (((i * 72 + 36) - 90) * Math.PI) / 180;
        const ox = Math.cos(outerAngle) * r;
        const oy = Math.sin(outerAngle) * r;
        const ix = Math.cos(innerAngle) * (r * 0.45);
        const iy = Math.sin(innerAngle) * (r * 0.45);
        if (i === 0) c.moveTo(ox, oy);
        else c.lineTo(ox, oy);
        c.lineTo(ix, iy);
      }
      c.closePath();
      c.fill();
    };

    const tick = () => {
      rafRef.current = null;
      if (!ctx || !canvas) return;

      const list = particlesRef.current;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.wobble += p.wobbleSpeed;
        p.x += p.vx + Math.sin(p.wobble) * 1.1;
        p.y += p.vy;
        p.vy += 0.24; // gravity
        p.vx *= 0.985;
        p.vy *= 0.992;
        p.rotation += p.vRot;
        p.alpha -= p.decay;

        if (p.alpha <= 0.01 || p.y > window.innerHeight + 60) {
          list.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));
        ctx.fillStyle = p.color;

        if (p.shape === 'star') {
          drawStar(ctx, p.width * 0.65);
        } else if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.width * 0.45, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === 'ticket') {
          const flip = Math.cos(p.wobble * 1.4);
          ctx.scale(1, Math.max(0.25, Math.abs(flip)));
          ctx.fillRect(-p.width / 2, -p.height / 2, p.width, p.height);
          ctx.strokeStyle = '#1A1A1A';
          ctx.lineWidth = 1;
          ctx.strokeRect(-p.width / 2, -p.height / 2, p.width, p.height);
        } else {
          const flip = Math.cos(p.wobble * 1.6);
          ctx.scale(1, Math.max(0.2, Math.abs(flip)));
          ctx.fillRect(-p.width / 2, -p.height / 2, p.width, p.height);
        }

        ctx.restore();
      }

      if (list.length > 0) {
        rafRef.current = window.requestAnimationFrame(tick);
      }
    };

    const ensureLoop = () => {
      if (rafRef.current === null) {
        rafRef.current = window.requestAnimationFrame(tick);
      }
    };

    const spawnBurst = (
      x: number,
      y: number,
      count: number,
      spreadDeg: number,
      baseAngleDeg: number,
      power: number
    ) => {
      const actualCount = prefersReducedRef.current ? Math.min(12, Math.floor(count / 4)) : count;
      const shapes: ConfettiParticle['shape'][] = ['ribbon', 'star', 'circle', 'ticket'];

      for (let i = 0; i < actualCount; i++) {
        const angleRad =
          ((baseAngleDeg + (Math.random() - 0.5) * spreadDeg) * Math.PI) / 180;
        const speed = power * (0.45 + Math.random() * 0.85);
        particlesRef.current.push({
          x,
          y,
          vx: Math.cos(angleRad) * speed,
          vy: Math.sin(angleRad) * speed,
          width: 7 + Math.random() * 7,
          height: 5 + Math.random() * 10,
          color: PARTY_COLORS[Math.floor(Math.random() * PARTY_COLORS.length)],
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.22,
          wobble: Math.random() * Math.PI * 2,
          wobbleSpeed: 0.08 + Math.random() * 0.1,
          alpha: 1,
          decay: 0.0065 + Math.random() * 0.006,
          shape: shapes[Math.floor(Math.random() * shapes.length)],
        });
      }
      ensureLoop();
    };

    const fireClickParty = (source: PartySource, clickX: number, clickY: number) => {
      const w = window.innerWidth;
      const h = window.innerHeight;

      // 1. Direct explosion at click coordinates
      spawnBurst(clickX, clickY, 44, 360, -90, 10.5);

      // 2. Dual side cinema cannons
      spawnBurst(24, h * 0.82, 34, 52, -58, 16.5);
      spawnBurst(w - 24, h * 0.82, 34, 52, -122, 16.5);

      // Non-blocking top celebratory toast
      if (toastTimeoutRef.current) window.clearTimeout(toastTimeoutRef.current);
      setClickToast({ id: Date.now(), source });
      toastTimeoutRef.current = window.setTimeout(() => {
        setClickToast(null);
      }, 3600);
    };

    const fireGrandReturnParty = (source: PartySource) => {
      const w = window.innerWidth;
      const h = window.innerHeight;

      // Clear previous wave timers
      waveTimeoutsRef.current.forEach((id) => window.clearTimeout(id));
      waveTimeoutsRef.current = [];

      // Wave 1: Side cannons + center crown burst
      spawnBurst(20, h * 0.85, 55, 56, -55, 19);
      spawnBurst(w - 20, h * 0.85, 55, 56, -125, 19);
      spawnBurst(w * 0.5, h * 0.32, 48, 360, -90, 11);

      // Wave 2: Overhead cinema golden shower
      waveTimeoutsRef.current.push(
        window.setTimeout(() => {
          spawnBurst(w * 0.25, h * 0.2, 42, 140, 90, 7.5);
          spawnBurst(w * 0.75, h * 0.2, 42, 140, 90, 7.5);
        }, 420)
      );

      // Wave 3: Grand finale cannons
      waveTimeoutsRef.current.push(
        window.setTimeout(() => {
          spawnBurst(w * 0.15, h * 0.9, 45, 50, -62, 18);
          spawnBurst(w * 0.85, h * 0.9, 45, 50, -118, 18);
        }, 900)
      );

      setClickToast(null);
      setReturnModalSource(source);

      if (modalTimeoutRef.current) window.clearTimeout(modalTimeoutRef.current);
      modalTimeoutRef.current = window.setTimeout(() => {
        setReturnModalSource(null);
      }, 7800);
    };

    const readPendingReturn = (): { source: PartySource; ts: number } | null => {
      try {
        const raw = sessionStorage.getItem(STORAGE_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw) as { source?: PartySource; ts?: number };
        if (parsed.source === 'whatsapp' || parsed.source === 'cardapio') {
          return { source: parsed.source, ts: parsed.ts || 0 };
        }
      } catch {
        // Ignore storage errors
      }
      return null;
    };

    const handleGlobalClick = (e: MouseEvent) => {
      const source = detectPartySource(e.target as HTMLElement | null);
      if (!source) return;

      const x = e.clientX || window.innerWidth / 2;
      const y = e.clientY || window.innerHeight / 2;

      // Immediate party burst on click!
      fireClickParty(source, x, y);

      // Arm return-to-site celebration
      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ source, ts: Date.now() }));
      } catch {
        // Ignore storage errors
      }
      wasAwayRef.current = false;
    };

    const handleLeave = () => {
      if (readPendingReturn()) {
        wasAwayRef.current = true;
      }
    };

    const handleReturnCheck = (forceFromPageShow = false) => {
      if (document.visibilityState !== 'visible') return;
      const pending = readPendingReturn();
      if (!pending) return;

      const elapsed = Date.now() - pending.ts;
      // Trigger welcome-back party when returning after leaving the tab or returning via history
      if (wasAwayRef.current || forceFromPageShow || elapsed > 1200) {
        wasAwayRef.current = false;
        try {
          sessionStorage.removeItem(STORAGE_KEY);
        } catch {
          // Ignore storage errors
        }
        fireGrandReturnParty(pending.source);
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        handleLeave();
      } else {
        handleReturnCheck(false);
      }
    };

    const handlePageShow = (e: PageTransitionEvent) => {
      if (e.persisted) {
        handleReturnCheck(true);
      }
    };

    const handleFocus = () => handleReturnCheck(false);

    document.addEventListener('click', handleGlobalClick);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleLeave);
    window.addEventListener('focus', handleFocus);
    window.addEventListener('pageshow', handlePageShow);

    return () => {
      reducedQuery.removeEventListener('change', handleMotionChange);
      window.removeEventListener('resize', resizeCanvas);
      document.removeEventListener('click', handleGlobalClick);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleLeave);
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('pageshow', handlePageShow);
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
      if (modalTimeoutRef.current) window.clearTimeout(modalTimeoutRef.current);
      if (toastTimeoutRef.current) window.clearTimeout(toastTimeoutRef.current);
      waveTimeoutsRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const balloons = [
    { id: 1, x: 8, delay: 0.1, duration: 5.2, size: 46, color: '#FFB800' },
    { id: 2, x: 18, delay: 0.5, duration: 6.1, size: 38, color: '#E63946' },
    { id: 3, x: 30, delay: 0.25, duration: 5.8, size: 44, color: '#1A1A1A' },
    { id: 4, x: 70, delay: 0.35, duration: 5.5, size: 48, color: '#FFB800' },
    { id: 5, x: 82, delay: 0.15, duration: 6.2, size: 40, color: '#E63946' },
    { id: 6, x: 91, delay: 0.6, duration: 5.4, size: 44, color: '#1A1A1A' },
  ];

  const isWhatsAppReturn = returnModalSource === 'whatsapp';

  return (
    <div data-celebration-root="true">
      {/* Global 60fps HTML5 Canvas Confetti & Fireworks Layer */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[120] h-full w-full"
      />

      {/* Immediate Non-Blocking Click Party Banner */}
      <AnimatePresence>
        {clickToast && !returnModalSource && (
          <motion.div
            key={clickToast.id}
            initial={{ opacity: 0, y: -28, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            className="pointer-events-none fixed inset-x-0 top-24 z-[115] flex justify-center px-4 sm:top-28"
          >
            <div className="pointer-events-auto flex items-center gap-3 rounded-2xl border-3 border-bf-black bg-bf-yellow px-4 py-2.5 text-bf-black shadow-[4px_4px_0_#1A1A1A]">
              <Sparkles className="h-5 w-5 shrink-0 text-bf-red" aria-hidden="true" />
              <p className="font-baloo text-sm font-extrabold leading-tight sm:text-base">
                {clickToast.source === 'whatsapp'
                  ? 'Luzes, câmera, pedido! Abrindo o WhatsApp da Burger Films.'
                  : 'Sessão de sabor aberta! Explore o cardápio de cinema.'}
              </p>
              <button
                type="button"
                aria-label="Fechar aviso"
                onClick={() => setClickToast(null)}
                className="ml-1 flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full bg-bf-black text-bf-yellow transition-colors hover:bg-bf-red hover:text-white"
              >
                <X className="h-3.5 w-3.5 stroke-[3px]" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Grand Return-to-Site Celebration Modal + Floating Balloons */}
      <AnimatePresence>
        {returnModalSource && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[118] overflow-hidden"
          >
            {/* Rising Cinema Balloons */}
            {!prefersReducedRef.current &&
              balloons.map((balloon) => (
                <motion.div
                  key={`balloon-${balloon.id}`}
                  initial={{ y: '110vh', x: `${balloon.x}vw`, opacity: 0.95, rotate: -10 }}
                  animate={{
                    y: '-25vh',
                    x: `${balloon.x + Math.sin(balloon.id) * 8}vw`,
                    rotate: [balloon.id % 2 === 0 ? 12 : -12, balloon.id % 2 === 0 ? -12 : 12],
                    opacity: [0.95, 0.95, 0],
                  }}
                  transition={{
                    duration: balloon.duration,
                    delay: balloon.delay,
                    ease: 'easeOut',
                    rotate: { repeat: Infinity, duration: 2.2, ease: 'easeInOut', repeatType: 'reverse' },
                  }}
                  className="pointer-events-none absolute flex flex-col items-center"
                  style={{ width: balloon.size }}
                >
                  <div
                    className="relative flex aspect-[4/5] w-full items-center justify-center rounded-full shadow-lg"
                    style={{ backgroundColor: balloon.color, border: '2px solid #1A1A1A' }}
                  >
                    <div className="absolute left-2 top-2 h-5 w-3 rounded-full bg-white/25" />
                    <Film className="h-5 w-5 text-white/60" />
                  </div>
                  <div
                    className="-mt-0.5 h-0 w-0 border-b-[8px] border-l-[6px] border-r-[6px] border-l-transparent border-r-transparent"
                    style={{ borderBottomColor: balloon.color }}
                  />
                  <svg width="10" height="36" className="mt-0.5 opacity-75">
                    <path d="M5,0 Q8,10 2,20 T5,36" fill="none" stroke="#1A1A1A" strokeWidth="1.5" />
                  </svg>
                </motion.div>
              ))}

            {/* Backdrop & Celebration Card */}
            <div
              onClick={() => setReturnModalSource(null)}
              className="absolute inset-0 flex items-center justify-center bg-bf-black/45 p-6 backdrop-blur-sm"
            >
              <motion.div
                onClick={(e) => e.stopPropagation()}
                initial={{ scale: 0.45, rotate: -10, opacity: 0 }}
                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                exit={{ scale: 0.7, rotate: 6, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 170, damping: 15 }}
                className="relative w-full max-w-md select-none rounded-[32px] border-4 border-bf-black bg-bf-yellow p-8 text-center shadow-[8px_8px_0_#1A1A1A]"
              >
                <div className="absolute -top-6 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border-3 border-bf-black bg-bf-black px-6 py-2 font-display text-xs tracking-widest text-bf-yellow uppercase shadow-[4px_4px_0_#FFFFFF]">
                  <Film className="h-4 w-4 fill-bf-yellow" aria-hidden="true" />
                  <span>Bem-vindo de volta!</span>
                </div>

                <button
                  type="button"
                  aria-label="Fechar comemoração"
                  onClick={() => setReturnModalSource(null)}
                  className="absolute right-4 top-4 cursor-pointer rounded-full border-2 border-bf-black bg-bf-black p-1.5 text-bf-yellow transition-colors hover:bg-bf-red hover:text-bf-white"
                >
                  <X className="h-4 w-4 stroke-[3px]" />
                </button>

                <div className="my-4">
                  <p className="mb-3 inline-flex items-center gap-1.5 font-baloo-caps text-xs font-black tracking-widest text-bf-red">
                    <Trophy className="h-4 w-4 fill-current" aria-hidden="true" />
                    <span>{isWhatsAppReturn ? 'PEDIDO EM CENA!' : 'CARDÁPIO DE ESTREIA!'}</span>
                  </p>

                  <h2 className="mb-4 font-display text-2xl leading-none tracking-tight text-bf-black uppercase md:text-3xl">
                    Sessão de Sabor <br />
                    <span className="text-3xl text-bf-red md:text-4xl">Autorizada!</span>
                  </h2>

                  <div className="rounded-2xl border-2 border-bf-black bg-bf-white p-4 text-left font-baloo text-sm leading-relaxed text-gray-800 shadow-[4px_4px_0_#1A1A1A]">
                    <p className="mb-1.5 flex items-center gap-1.5 font-bold text-bf-black">
                      <Sparkles className="h-4 w-4 shrink-0 text-bf-red" aria-hidden="true" />
                      <span>
                        {isWhatsAppReturn
                          ? 'Que bom ter você de volta ao Burger Films!'
                          : 'Pronto para escolher o protagonista da noite?'}
                      </span>
                    </p>
                    <p className="text-xs leading-normal text-gray-600">
                      {isWhatsAppReturn
                        ? 'Nosso elenco de cozinha em Penha-SC está pronto com a chapa quente e os holofotes acesos. Se quiser conferir mais combos ou sobremesas, o cardápio completo continua aqui!'
                        : 'Fraldinha na brasa, linha especial Karatê Burgers, combos para dividir e rodízio de mini burgers esperam por você nas nossas duas unidades em Armação!'}
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-center gap-1.5">
                  <Heart className="h-5 w-5 fill-current text-bf-red" aria-hidden="true" />
                  <span className="font-baloo text-[11px] font-bold tracking-widest text-bf-black uppercase">
                    Burger Films agradece!
                  </span>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
