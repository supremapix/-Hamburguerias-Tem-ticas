import { useEffect, useState } from 'react';

const measurementId = 'G-1LSXBSYJPX';
const preferenceKey = 'burger-films:analytics-preference:v1';
const productionOrigin = 'https://www.burgerfilms.com.br';
const whatsappNumber = '5547992155989';
const settingEvent = 'burger-films:analytics-policy';
type Choice = 'allow' | 'deny';
type Metric = 'menu_click' | 'whatsapp_click';
type Gtag = (...args: unknown[]) => void;
type AnalyticsWindow = Window & { dataLayer?: unknown[]; gtag?: Gtag };
const optOutFlag = 'ga-disable-' + measurementId;
let initialized = false;

export function classifyBurgerFilmsClick(href: string | null, mobileMenuControl: boolean, origin: string): Metric | null {
  if (!href) return mobileMenuControl ? 'menu_click' : null;
  try {
    const url = new URL(href, origin);
    if (url.protocol !== 'https:') return null;
    if (url.origin === origin && url.pathname === '/' && url.hash === '#menu') return 'menu_click';
    const recipient = url.hostname === 'wa.me'
      ? url.pathname.replace(/^\/|\/$/g, '')
      : ['api.whatsapp.com', 'web.whatsapp.com'].includes(url.hostname) && /^\/send\/?$/.test(url.pathname)
        ? url.searchParams.get('phone') : null;
    return recipient === whatsappNumber ? 'whatsapp_click' : null;
  } catch {
    return null;
  }
}

function readChoice(): Choice | null {
  try {
    const value = localStorage.getItem(preferenceKey);
    return value === 'allow' || value === 'deny' ? value : null;
  } catch {
    return null;
  }
}

function setGoogleCollection(allowed: boolean) {
  const w = window as AnalyticsWindow;
  Object.assign(w, { [optOutFlag]: !allowed });
  if (!allowed) {
    if (initialized) w.gtag?.('consent', 'update', { analytics_storage: 'denied' });
    return;
  }
  if (!initialized) {
    initialized = true;
    w.dataLayer ??= [];
    w.gtag ??= function () { w.dataLayer?.push(arguments); };
    w.gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });
    w.gtag('js', new Date());
    w.gtag('config', measurementId, {
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      page_location: location.origin + location.pathname,
      page_referrer: '',
    });
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
    document.head.append(script);
  } else {
    w.gtag?.('consent', 'update', { analytics_storage: 'granted' });
  }
}

export default function BurgerFilmsAnalytics() {
  const [enabledOnHost, setEnabledOnHost] = useState(false);
  const [choice, setChoice] = useState<Choice | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (location.origin !== productionOrigin) return;
    const saved = readChoice();
    setEnabledOnHost(true);
    setChoice(saved);
    setOpen(!saved);
    setGoogleCollection(saved === 'allow');
    const onSettings = () => setOpen(true);
    window.addEventListener(settingEvent, onSettings);
    return () => window.removeEventListener(settingEvent, onSettings);
  }, []);

  useEffect(() => {
    if (!enabledOnHost || choice !== 'allow') return;
    const onClick = (e: MouseEvent) => {
      if (!(e.target instanceof Element) || e.button !== 0) return;
      const control = e.target.closest('a[href], button[data-bf-menu-cta]');
      if (!control) return;
      const href = control.getAttribute('href');
      const menu = control.hasAttribute('data-bf-menu-cta');
      const destination = href === '#menu' ? '/#menu' : href;
      const metric = classifyBurgerFilmsClick(destination, menu, location.origin);
      if (!metric) return;
      (window as AnalyticsWindow).gtag?.('event', metric, {
        send_to: measurementId,
        page_location: location.origin + location.pathname,
        page_referrer: '',
      });
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [enabledOnHost, choice]);

  function choose(value: Choice) {
    try { localStorage.setItem(preferenceKey, value); } catch { /* Session-only if storage is unavailable. */ }
    setGoogleCollection(value === 'allow');
    setChoice(value);
    setOpen(false);
    if (value === 'deny') {
      const names = ['_ga', '_ga_' + measurementId.slice(2)];
      for (const name of names) {
        document.cookie = name + '=; Max-Age=0; Path=/; SameSite=Lax; Secure';
        document.cookie = name + '=; Max-Age=0; Path=/; Domain=burgerfilms.com.br; SameSite=Lax; Secure';
      }
    }
  }

  if (!enabledOnHost) return null;
  return (
    <div className="bg-neutral-950 px-4 py-3 text-center text-sm text-white print:hidden">
      <button type="button" onClick={() => window.dispatchEvent(new Event(settingEvent))}
        className="min-h-11 rounded-md px-3 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-white">
        Preferências de medição
      </button>
      {open && (
        <section aria-label="Preferências de medição" className="fixed inset-x-3 bottom-3 z-[100] mx-auto max-w-sm rounded-xl border border-white/30 bg-neutral-950 p-4 text-left text-white shadow-xl">
          <h2 className="text-base font-bold">Podemos medir como você usa o site?</h2>
          <p className="mt-2 text-sm leading-relaxed">Com sua permissão, o Google Analytics mede os cliques no cardápio e no WhatsApp. Você pode mudar sua escolha neste rodapé.</p>
          <div className="mt-3 grid grid-cols-1 gap-2 min-[360px]:grid-cols-2">
            <button type="button" onClick={() => choose('deny')} className="min-h-11 rounded-lg border border-white/70 px-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-white">Só essenciais</button>
            <button type="button" onClick={() => choose('allow')} className="min-h-11 rounded-lg bg-white px-3 text-sm font-semibold text-neutral-950 focus-visible:outline-2 focus-visible:outline-white">Permitir medição</button>
          </div>
        </section>
      )}
    </div>
  );
}
