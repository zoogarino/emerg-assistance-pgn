import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Copy, Check, Phone, X, Loader2, MapPinOff, Plus } from "lucide-react";
import home from "@/assets/home.jpg.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Emergency Quick Access — Pocket Guide Namibia" },
      { name: "description", content: "Interactive mock-up of the premium press-and-hold SOS feature." },
      { property: "og:title", content: "Emergency Quick Access — Pocket Guide Namibia" },
      { property: "og:description", content: "Interactive mock-up of the premium press-and-hold SOS feature." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

type GpsMode = "fix" | "slow" | "denied";
const HOLD_MS = 1500;
const NUMBERS = [
  { name: "Nationwide Police", desc: "Crime and general emergencies", num: "10111" },
  { name: "MVA Accident Response", desc: "Road accident response", num: "9682" },
  { name: "E-Med Rescue", desc: "Private ambulance service", num: "924" },
  { name: "Lifelink", desc: "Private ambulance service", num: "999" },
  { name: "Lady Pohamba", desc: "Private ambulance service", num: "936" },
];

function Toggle<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { v: T; l: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{label}</span>
      <div className="flex rounded-full border-2 border-teal bg-surface p-1">
        {options.map((o) => (
          <button key={o.v} onClick={() => onChange(o.v)}
            className={`min-h-9 flex-1 rounded-full px-3 text-sm font-bold transition-colors ${value === o.v ? "bg-charcoal text-surface" : "text-charcoal"}`}>
            {o.l}
          </button>
        ))}
      </div>
    </div>
  );
}

function Index() {
  const [premium, setPremium] = useState<"premium" | "free">("premium");
  const [gps, setGps] = useState<GpsMode>("fix");
  const [open, setOpen] = useState(false);
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-stage p-6 lg:flex-row lg:items-start">
      <div className="flex w-full max-w-[260px] flex-col gap-4 lg:mt-10">
        <h1 className="text-lg font-extrabold text-charcoal">Dev controls</h1>
        <Toggle label="User type" value={premium} onChange={(v) => { setPremium(v); if (v === "free") setOpen(false); }}
          options={[{ v: "premium", l: "Premium" }, { v: "free", l: "Free" }]} />
        <Toggle label="GPS state" value={gps} onChange={setGps}
          options={[{ v: "fix", l: "Fix" }, { v: "slow", l: "Slow" }, { v: "denied", l: "Denied" }]} />
      </div>
      <div className="relative h-[844px] w-[390px] shrink-0 overflow-hidden rounded-[44px] border-[10px] border-charcoal bg-charcoal shadow-2xl">
        <img src={home.url} alt="Pocket Guide Namibia map" className="absolute inset-0 h-full w-full object-cover object-top select-none" draggable={false} />
        {premium === "premium" && <SosButton onTrigger={() => setOpen(true)} />}
        {premium === "premium" && <Sheet open={open} onClose={() => setOpen(false)} gps={gps} />}
      </div>
    </div>
  );
}

function SosButton({ onTrigger }: { onTrigger: () => void }) {
  const [holding, setHolding] = useState(false);
  const [hint, setHint] = useState(0);
  const timer = useRef<number | null>(null);
  const start = useRef(0);
  const C = 2 * Math.PI * 30.5;

  const down = (e: React.PointerEvent) => {
    e.preventDefault(); e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    start.current = Date.now();
    setHolding(true);
    timer.current = window.setTimeout(() => {
      timer.current = null; setHolding(false);
      navigator.vibrate?.(100);
      onTrigger();
    }, HOLD_MS);
  };
  const up = (e: React.PointerEvent) => {
    e.stopPropagation();
    if (timer.current) {
      clearTimeout(timer.current); timer.current = null;
      if (Date.now() - start.current < 300) setHint((h) => h + 1);
    }
    setHolding(false);
  };

  return (
    <div className="absolute right-4 top-[92px] z-10 flex w-[72px] select-none flex-col items-center" style={{ WebkitTouchCallout: "none", touchAction: "none" }}
      onContextMenu={(e) => e.preventDefault()} onTouchStart={(e) => e.stopPropagation()}>
      <div className="relative h-[72px] w-[72px]">
        {hint > 0 && <span key={hint} className="sos-hint pointer-events-none absolute inset-[8px] rounded-full border-4 border-surface" />}
        <svg className="pointer-events-none absolute inset-0 -rotate-90" viewBox="0 0 72 72">
          <circle cx="36" cy="36" r="30.5" fill="none" stroke="rgba(43,43,43,0.85)" strokeWidth="5" strokeLinecap="round" />
          <circle cx="36" cy="36" r="30.5" fill="none" stroke="#FFC400" strokeWidth="5" strokeLinecap="round"
            strokeDasharray={C} strokeDashoffset={holding ? 0 : C}
            style={{ transition: holding ? `stroke-dashoffset ${HOLD_MS}ms linear` : "stroke-dashoffset 250ms ease-out" }} />
          <circle cx="36" cy="36" r="34" fill="none" stroke="var(--color-surface)" strokeWidth="2" />
        </svg>
        <button aria-label="Hold for SOS" onPointerDown={down} onPointerUp={up} onPointerCancel={up}
          className="absolute inset-2 flex items-center justify-center rounded-full border-2 border-transparent bg-sos text-sos-foreground"
          style={{ transform: `scale(${holding ? 1.08 : 1})`, transition: holding ? `transform ${HOLD_MS}ms ease-out` : "transform 200ms ease-out",
            boxShadow: holding ? "0 0 12px rgba(255,196,0,0.6)" : "none" }}>
          <Plus size={32} strokeWidth={4} />
        </button>
      </div>
      <span className="sos-label -mt-1 text-[11px] font-bold text-surface">Hold for SOS</span>
    </div>
  );
}

function Sheet({ open, onClose, gps }: { open: boolean; onClose: () => void; gps: GpsMode }) {
  const [drag, setDrag] = useState(0);
  const startY = useRef<number | null>(null);
  useEffect(() => { if (!open) setDrag(0); }, [open]);

  return (
    <div className={`absolute inset-0 z-20 ${open ? "" : "pointer-events-none"}`}>
      <div onClick={onClose} className={`absolute inset-0 bg-charcoal/60 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`} />
      <div role="dialog" aria-label="Emergency"
        className="absolute inset-x-0 bottom-0 flex h-[85%] flex-col rounded-t-3xl bg-surface shadow-2xl"
        style={{ transform: open ? `translateY(${drag}px)` : "translateY(100%)", transition: startY.current !== null ? "none" : "transform 320ms cubic-bezier(.2,.8,.2,1)" }}>
        <div className="touch-none px-5 pt-3"
          onPointerDown={(e) => { startY.current = e.clientY; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); }}
          onPointerMove={(e) => { if (startY.current !== null) setDrag(Math.max(0, e.clientY - startY.current)); }}
          onPointerUp={() => { const d = drag; startY.current = null; if (d > 100) onClose(); else setDrag(0); }}>
          <div className="mx-auto h-1.5 w-12 rounded-full bg-muted-foreground/30" />
          <div className="mt-3 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-sos text-sos-foreground"><Plus size={24} strokeWidth={4} /></span>
            <div className="flex-1">
              <h2 className="text-2xl font-extrabold text-charcoal">Emergency</h2>
              <p className="text-sm text-muted-foreground">Tap a number to call.</p>
            </div>
            <button aria-label="Close" onClick={onClose} onPointerDown={(e) => e.stopPropagation()}
              className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-charcoal"><X size={24} /></button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto px-5 pb-5 pt-4">
          <div className="flex flex-col gap-2.5">
            {NUMBERS.map((n) => (
              <a key={n.num} href={`tel:${n.num}`}
                className="flex min-h-16 items-center gap-3 rounded-2xl border-2 border-teal/40 bg-surface px-4 py-3 active:bg-secondary">
                <div className="min-w-0 flex-1">
                  <div className="font-extrabold leading-tight text-charcoal">{n.name}</div>
                  <div className="text-xs leading-snug text-muted-foreground">{n.desc}</div>
                </div>
                <span className="text-2xl font-extrabold text-charcoal">{n.num}</span>
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-sos text-sos-foreground"><Phone size={20} /></span>
              </a>
            ))}
          </div>
          {open && <GpsCard mode={gps} />}
          <p className="py-3 text-center text-[12px]" style={{ color: "#5F6368" }}>Numbers may vary by region. Verify before relying on them.</p>
        </div>
      </div>
    </div>
  );
}

function GpsCard({ mode }: { mode: GpsMode }) {
  const [locating, setLocating] = useState(true);
  const [copied, setCopied] = useState(false);
  useEffect(() => { setLocating(true); const t = setTimeout(() => setLocating(false), mode === "slow" ? 2200 : 1200); return () => clearTimeout(t); }, [mode]);
  const coords = mode === "slow" ? "-22.5703, 17.0836" : "-22.6792, 14.5266";
  const copy = async () => {
    try { await navigator.clipboard.writeText(coords); } catch { /* ignore */ }
    setCopied(true); setTimeout(() => setCopied(false), 1600);
  };
  return (
    <div className="mt-4 rounded-2xl bg-charcoal p-4 text-surface">
      <div className="text-xs font-bold uppercase tracking-wider opacity-70">Your location</div>
      {locating ? (
        <div className="mt-2 flex items-center gap-2 text-lg font-bold"><Loader2 className="animate-spin" size={22} /> Locating...</div>
      ) : mode === "denied" ? (
        <div className="mt-2 flex items-start gap-2"><MapPinOff size={22} className="mt-0.5 shrink-0" />
          <div><div className="font-bold">Location unavailable</div><div className="text-sm opacity-80">Permission denied or GPS is off. Enable location in settings, or describe a nearby landmark.</div></div>
        </div>
      ) : (
        <>
          <div className="mt-2 flex items-center gap-3">
            <span className="flex-1 whitespace-nowrap font-mono text-[20px] font-bold tracking-tighter">{coords}</span>
            <button onClick={copy} className="flex min-h-12 items-center gap-1.5 rounded-full bg-surface px-4 font-extrabold text-charcoal">
              {copied ? <><Check size={18} /> Copied</> : <><Copy size={18} /> Copy</>}
            </button>
          </div>
          <div className="mt-1 text-sm opacity-80">{mode === "fix" ? "Accuracy ±8 m" : "Last known location, updated 2 min ago"}</div>
        </>
      )}
    </div>
  );
}
