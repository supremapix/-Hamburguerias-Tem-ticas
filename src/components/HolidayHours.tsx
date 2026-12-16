import { useEffect, useRef, useState } from 'react';
import { Clock3, Sparkles, X } from 'lucide-react';
import './HolidayHours.css';

// End of the last date covered by the notice, in Penha (UTC−03:00).
const campaignEnd = Date.parse('2027-01-02T00:00:00-03:00');
const seenKey = 'bf-holiday-hours-2026-v1';
let seenInMemory = false;
const seen = () => {
  try { return seenInMemory || sessionStorage.getItem(seenKey) === '1'; }
  catch { return seenInMemory; }
};
const markSeen = () => {
  seenInMemory = true;
  try { sessionStorage.setItem(seenKey, '1'); } catch { /* Storage may be disabled. */ }
};

const schedule = [
  { date: 'A partir de 18/12', label: 'Das 18h à meia-noite', note: 'Novo horário a partir de sexta-feira.' },
  { date: '24 e 25/12', label: 'Funcionamento normal', note: 'Véspera e dia de Natal.' },
  { date: '31/12', label: 'Das 17h às 21h', note: 'Horário especial de Réveillon.', special: true },
  { date: '01/01/2027', label: 'Funcionamento normal', note: 'Aberto no primeiro dia do ano.' },
];

export default function HolidayHours({ menuOpen }: { menuOpen: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const dismissButton = useRef<HTMLButtonElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const wasManual = useRef(false);
  const [active, setActive] = useState(() => Date.now() < campaignEnd);

  const show = (manual: boolean) => {
    const el = dialog.current;
    if (!el || el.open || Date.now() >= campaignEnd || document.querySelector('dialog[open], [role="dialog"][aria-modal="true"]')) return;
    if (typeof el.showModal !== 'function') return;
    wasManual.current = manual;
    el.showModal();
    markSeen();
    dismissButton.current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    if (!active) return;
    const when = window.setTimeout(() => {
      dialog.current?.close();
      setActive(false);
    }, Math.min(2_147_483_647, Math.max(0, campaignEnd - Date.now())));
    return () => window.clearTimeout(when);
  }, [active]);

  useEffect(() => {
    if (!active || menuOpen || seen() || window.location.hash) return;
    const timer = window.setTimeout(() => {
      if (document.hidden || window.location.hash || window.scrollY > 96 || document.activeElement !== document.body) return;
      show(false);
    }, 5400);
    return () => window.clearTimeout(timer);
  }, [active, menuOpen]);

  if (!active) return null;

  return (
    <section className="bf-holiday-strip" aria-label="Aviso de fim de ano">
      <button type="button" ref={trigger} className="bf-holiday-trigger" onClick={() => show(true)} aria-haspopup="dialog" aria-controls="bf-holiday-dialog">
        <Clock3 size={19} aria-hidden="true" /> <span>Horários de fim de ano</span> <span className="bf-holiday-chevron" aria-hidden="true">›</span>
      </button>

      <dialog id="bf-holiday-dialog" className="bf-holiday-dialog" ref={dialog}
        aria-labelledby="bf-holiday-title" aria-describedby="bf-holiday-lead"
        onClose={() => { if (wasManual.current) trigger.current?.focus({ preventScroll: true }); }}
        onClick={(event) => {
          if (event.target !== event.currentTarget) return;
          const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect();
          if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) event.currentTarget.close();
        }}>
        <div className="bf-holiday-panel">
          <button type="button" ref={dismissButton} className="bf-holiday-close" onClick={() => dialog.current?.close()} aria-label="Fechar aviso">
            <X size={23} aria-hidden="true" />
          </button>
          <header className="bf-holiday-scene">
            <div className="bf-holiday-rays" aria-hidden="true" />
            <div className="bf-holiday-intro">
              <span className="bf-holiday-kicker"><Sparkles size={15} aria-hidden="true" /> Boas festas!</span>
              <h2 id="bf-holiday-title">Horários de<br className="bf-holiday-break" /> fim de ano</h2>
              <p id="bf-holiday-lead">Programe sua visita à Burger Films.</p>
            </div>
            <img className="bf-holiday-mascot" src="/personagem-burger-films.webp" alt="" width="164" height="178" decoding="async" loading="lazy" />
          </header>
          <div className="bf-holiday-body">
            <ul className="bf-holiday-schedule" aria-label="Programação de fim de ano">
              {schedule.map((entry) => (
                <li key={entry.date} className={entry.special ? 'bf-holiday-special' : undefined}>
                  <span className="bf-holiday-date">{entry.date}</span>
                  <strong>{entry.label}</strong>
                  <span className="bf-holiday-note">{entry.note}</span>
                </li>
              ))}
            </ul>
            <div className="bf-holiday-actions">
              <a className="bf-holiday-contact" href="https://wa.me/5547992155989" target="_blank" rel="noopener noreferrer">Consultar no WhatsApp</a>
              <button type="button" className="bf-holiday-done" onClick={() => dialog.current?.close()}>Entendi</button>
            </div>
          </div>
        </div>
      </dialog>
    </section>
  );
}
