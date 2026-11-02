import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

export const SOS_HOLD_MS = 1500;
const HINT_KEY = "pgn-sos-opened";
const C = 2 * Math.PI * 34.5;

export function SosButton({ onTrigger }: { onTrigger: () => void }) {
  const [holding, setHolding] = useState(false);
  const [hint, setHint] = useState(0);
  const [experienced, setExperienced] = useState(false);
  const [burst, setBurst] = useState(0);
  const timer = useRef<number | null>(null);
  const start = useRef(0);
  const pulse = useRef<SVGSVGElement>(null);

  useEffect(() => {
    try { setExperienced(localStorage.getItem(HINT_KEY) === "true"); } catch { /* Storage may be unavailable. */ }
    return () => { if (timer.current !== null) clearTimeout(timer.current); };
  }, []);

  useEffect(() => {
    if (!holding || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rings = pulse.current?.querySelectorAll("circle");
    if (!rings) return;
    const animations = Array.from(rings, (ring, i) => {
      const animation = ring.animate([
        { transform: "scale(1)", opacity: 1 },
        { transform: "scale(1.2973)", opacity: 0 },
      ], { duration: 700, iterations: Infinity, easing: "ease-out" });
      animation.currentTime = i * 350;
      return animation;
    });
    let frame = 0;
    const accelerate = () => {
      const progress = Math.min(1, (Date.now() - start.current) / SOS_HOLD_MS);
      animations.forEach((animation) => animation.updatePlaybackRate(700 / (700 - 300 * progress)));
      frame = requestAnimationFrame(accelerate);
    };
    frame = requestAnimationFrame(accelerate);
    return () => {
      cancelAnimationFrame(frame);
      animations.forEach((animation) => animation.pause());
      window.setTimeout(() => animations.forEach((animation) => animation.cancel()), 150);
    };
  }, [holding]);

  const down = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault(); e.stopPropagation();
    if (timer.current !== null) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    start.current = Date.now();
    setHolding(true);
    timer.current = window.setTimeout(() => {
      timer.current = null;
      setHolding(false);
      setBurst((n) => n + 1);
      setExperienced(true);
      try { localStorage.setItem(HINT_KEY, "true"); } catch { /* Keep this session's state. */ }
      navigator.vibrate?.(100);
      onTrigger();
    }, SOS_HOLD_MS);
  };
  const up = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (timer.current !== null) {
      clearTimeout(timer.current); timer.current = null;
      if (e.type !== "pointercancel" && Date.now() - start.current < 300) setHint((h) => h + 1);
    }
    setHolding(false);
  };

  return (
    <div className="sos-control absolute right-4 top-[92px] z-10 flex w-[72px] select-none flex-col items-center"
      onContextMenu={(e) => e.preventDefault()} onTouchStart={(e) => e.stopPropagation()}>
      <div className={`sos-button-shell relative h-[72px] w-[72px] ${holding ? "is-holding" : ""}`}>
        <svg ref={pulse} aria-hidden="true" className={`sos-pulses ${holding ? "is-active" : ""}`} viewBox="0 0 112 112">
          <circle cx="56" cy="56" r="37" /><circle cx="56" cy="56" r="37" />
        </svg>
        {burst > 0 && <svg key={burst} aria-hidden="true" className="sos-burst" viewBox="0 0 112 112"><circle cx="56" cy="56" r="37" /></svg>}
        {hint > 0 && <span key={hint} className="sos-hint pointer-events-none absolute inset-[6px] rounded-full border-4 border-surface" />}
        <svg aria-hidden="true" className="pointer-events-none absolute inset-0 -rotate-90" viewBox="0 0 72 72">
          <circle className="sos-track" cx="36" cy="36" r="34.5" fill="none" strokeWidth="5" strokeLinecap="round" />
          <circle className="sos-progress" cx="36" cy="36" r="34.5" fill="none" strokeWidth="5" strokeLinecap="round"
            strokeDasharray={C} strokeDashoffset={holding ? 0 : C}
            style={{ transition: holding ? `stroke-dashoffset ${SOS_HOLD_MS}ms linear` : "stroke-dashoffset 250ms ease-out" }} />
          <circle cx="36" cy="36" r="35" fill="none" stroke="var(--color-surface)" strokeWidth="2" />
        </svg>
        <Button aria-label="Hold for SOS" variant="ghost" onPointerDown={down} onPointerUp={up} onPointerCancel={up} onLostPointerCapture={up}
          className="sos-trigger absolute inset-[6px] h-[60px] w-[60px] rounded-full p-0 text-[17px] font-bold"
          style={{ transform: `scale(${holding ? 1.08 : 1})`, transition: holding ? `transform ${SOS_HOLD_MS}ms ease-out` : "transform 200ms ease-out" }}>
          SOS
        </Button>
      </div>
      <span className={`sos-chip mt-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] ${experienced ? "is-hidden" : ""}`} aria-hidden={experienced}>Hold 1.5s</span>
    </div>
  );
}