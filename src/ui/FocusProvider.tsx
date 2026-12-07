import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import type { Direction } from "../lib/types";

interface FocusMeta {
  el: HTMLElement;
  onSelect?: () => void;
}

interface FocusCtx {
  currentId: string | null;
  register: (id: string, el: HTMLElement, onSelect?: () => void) => void;
  unregister: (id: string) => void;
  focus: (id: string) => void;
  focusFirst: () => void;
  setOnBack: (cb: () => void) => void;
  setTextMode: (on: boolean) => void;
}

const Ctx = createContext<FocusCtx | null>(null);

function center(r: DOMRect) {
  return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
}

export function FocusProvider({ children }: { children: React.ReactNode }) {
  const [currentId, setCurrentId] = useState<string | null>(null);
  const map = useRef(new Map<string, FocusMeta>());
  const currentRef = useRef<string | null>(null);
  const onBackRef = useRef<() => void>();
  const textModeRef = useRef(false);

  const focus = useCallback((id: string) => {
    const m = map.current.get(id);
    if (!m) return;
    currentRef.current = id;
    setCurrentId(id);
    try {
      m.el.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "auto" });
    } catch {}
    try {
      m.el.focus({ preventScroll: true });
    } catch {}
  }, []);

  const focusFirst = useCallback(() => {
    const first = map.current.keys().next().value;
    if (first) focus(first as string);
  }, [focus]);

  const register = useCallback((id: string, el: HTMLElement, onSelect?: () => void) => {
    map.current.set(id, { el, onSelect });
    if (!currentRef.current) focus(id);
  }, [focus]);

  const unregister = useCallback(
    (id: string) => {
      if (!map.current.has(id)) return;
      map.current.delete(id);
      if (currentRef.current === id) {
        currentRef.current = null;
        setCurrentId(null);
        // Re-focus the first available element so the UI never loses focus.
        requestAnimationFrame(() => {
          if (!currentRef.current) focusFirst();
        });
      }
    },
    [focusFirst]
  );

  const setOnBack = useCallback((cb: () => void) => {
    onBackRef.current = cb;
  }, []);

  const setTextMode = useCallback((on: boolean) => {
    textModeRef.current = on;
  }, []);

  const move = useCallback(
    (dir: Direction) => {
      const curId = currentRef.current;
      if (!curId) {
        focusFirst();
        return;
      }
      const cur = map.current.get(curId);
      if (!cur) {
        focusFirst();
        return;
      }
      const cr = cur.el.getBoundingClientRect();
      const cc = center(cr);
      let best: string | null = null;
      let bestCost = Infinity;
      for (const [id, m] of map.current) {
        if (id === curId) continue;
        const r = m.el.getBoundingClientRect();
        if (!r.width || !r.height) continue;
        const c = center(r);
        let primary = 0;
        let perp = 0;
        if (dir === "right") {
          if (c.x <= cc.x) continue;
          primary = c.x - cc.x;
          perp = Math.abs(c.y - cc.y);
        } else if (dir === "left") {
          if (c.x >= cc.x) continue;
          primary = cc.x - c.x;
          perp = Math.abs(c.y - cc.y);
        } else if (dir === "down") {
          if (c.y <= cc.y) continue;
          primary = c.y - cc.y;
          perp = Math.abs(c.x - cc.x);
        } else {
          if (c.y >= cc.y) continue;
          primary = cc.y - c.y;
          perp = Math.abs(c.x - cc.x);
        }
        const tol =
          dir === "left" || dir === "right"
            ? Math.max(cr.h, r.h) / 2 + 50
            : Math.max(cr.w, r.w) / 2 + 120;
        if (perp > tol) continue;
        const cost = primary + perp * 1.4;
        if (cost < bestCost) {
          bestCost = cost;
          best = id;
        }
      }
      if (best) focus(best);
    },
    [focus, focusFirst]
  );

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (textModeRef.current) return; // let inputs handle typing
      const dirs: Record<string, Direction> = {
        ArrowUp: "up",
        ArrowDown: "down",
        ArrowLeft: "left",
        ArrowRight: "right",
      };
      if (e.key in dirs) {
        e.preventDefault();
        move(dirs[e.key]);
      } else if (e.key === "Enter") {
        const m = map.current.get(currentRef.current || "");
        if (m?.onSelect) {
          e.preventDefault();
          m.onSelect();
        }
      } else if (e.key === "Backspace" || e.key === "GoBack" || e.key === "BrowserBack") {
        if (onBackRef.current) {
          e.preventDefault();
          onBackRef.current();
        }
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [move]);

  return (
    <Ctx.Provider
      value={{ currentId, register, unregister, focus, focusFirst, setOnBack, setTextMode }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useFocus() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useFocus must be used within FocusProvider");
  return ctx;
}

interface FocusableOpts {
  focusKey: string;
  onSelect?: () => void;
  autoFocus?: boolean;
}

export function useFocusable(opts: FocusableOpts) {
  const ref = useRef<HTMLDivElement>(null);
  const { register, unregister, focus, currentId } = useFocus();
  const focused = currentId === opts.focusKey;

  useEffect(() => {
    if (!ref.current) return;
    ref.current.tabIndex = -1;
    register(opts.focusKey, ref.current, opts.onSelect);
    return () => unregister(opts.focusKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opts.focusKey]);

  // keep latest onSelect
  useEffect(() => {
    if (ref.current) register(opts.focusKey, ref.current, opts.onSelect);
  }, [opts.onSelect, opts.focusKey, register]);

  useEffect(() => {
    if (opts.autoFocus && !currentId) focus(opts.focusKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opts.autoFocus]);

  const setRef = (el: HTMLDivElement | null) => {
    ref.current = el;
    if (el) {
      el.tabIndex = -1;
      register(opts.focusKey, el, opts.onSelect);
    }
  };

  return { ref, setRef, focused, focus: () => focus(opts.focusKey) };
}
