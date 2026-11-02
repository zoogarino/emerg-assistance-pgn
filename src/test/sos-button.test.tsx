import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SosButton } from "@/components/sos-button";

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  vi.stubGlobal("matchMedia", () => ({ matches: true }));
  HTMLElement.prototype.setPointerCapture = vi.fn();
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); });

describe("SOS hold rules", () => {
  it("opens exactly after a 1500ms hold", () => {
    const trigger = vi.fn();
    render(<SosButton onTrigger={trigger} />);
    fireEvent.pointerDown(screen.getByRole("button"));
    act(() => vi.advanceTimersByTime(1499));
    expect(trigger).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(trigger).toHaveBeenCalledTimes(1);
  });
  it("cancels an early release without opening", () => {
    const trigger = vi.fn();
    render(<SosButton onTrigger={trigger} />);
    fireEvent.pointerDown(screen.getByRole("button"));
    act(() => vi.advanceTimersByTime(1000));
    fireEvent.pointerUp(screen.getByRole("button"));
    act(() => vi.advanceTimersByTime(1500));
    expect(trigger).not.toHaveBeenCalled();
    expect(localStorage.getItem("pgn-sos-opened")).toBeNull();
  });
  it("remembers only a successful opening across remounts", () => {
    const first = render(<SosButton onTrigger={() => {}} />);
    expect(localStorage.getItem("pgn-sos-opened")).toBeNull();
    fireEvent.pointerDown(screen.getByRole("button"));
    act(() => vi.advanceTimersByTime(1500));
    first.unmount();
    render(<SosButton onTrigger={() => {}} />);
    expect(localStorage.getItem("pgn-sos-opened")).toBe("true");
  });
});