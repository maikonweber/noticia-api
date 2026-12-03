"use client";

import { useEffect, useSyncExternalStore } from "react";
import {
  THEME_EVENT,
  THEME_LABEL,
  THEME_PREFS,
  THEME_STORAGE_KEY,
  applyTheme,
  cycleTheme,
  isThemePref,
  readDomTheme,
  type ThemePref,
  type ResolvedTheme,
} from "@/lib/theme";

const SERVER_SNAP = { pref: "system" as ThemePref, resolved: "light" as ResolvedTheme };

function subscribe(onChange: () => void) {
  const onTheme = () => onChange();
  window.addEventListener(THEME_EVENT, onTheme);
  window.addEventListener("storage", onTheme);
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  mq.addEventListener("change", onTheme);
  return () => {
    window.removeEventListener(THEME_EVENT, onTheme);
    window.removeEventListener("storage", onTheme);
    mq.removeEventListener("change", onTheme);
  };
}

// useSyncExternalStore exige a mesma referência se nada mudou;
// um objeto novo a cada chamada causa o erro React #185 (loop de update).
let snap = SERVER_SNAP;
function getSnapshot() {
  const next = readDomTheme();
  if (snap.pref === next.pref && snap.resolved === next.resolved) return snap;
  snap = next;
  return snap;
}

function useTheme() {
  return useSyncExternalStore(subscribe, getSnapshot, () => SERVER_SNAP);
}

/** Mantém o tema em sincronia com o sistema operacional e com outras abas. */
export function ThemeSync() {
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onSystem = () => {
      if (readDomTheme().pref === "system") applyTheme("system");
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key !== THEME_STORAGE_KEY) return;
      applyTheme(isThemePref(e.newValue) ? e.newValue : "system");
    };
    mq.addEventListener("change", onSystem);
    window.addEventListener("storage", onStorage);
    return () => {
      mq.removeEventListener("change", onSystem);
      window.removeEventListener("storage", onStorage);
    };
  }, []);
  return null;
}

function IconSystem({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
      <rect x="3.5" y="4.5" width="17" height="12" rx="1.8" />
      <path strokeLinecap="round" d="M8 19.5h8M12 16.5v3" />
    </svg>
  );
}

function IconSun({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
      <circle cx="12" cy="12" r="4" />
      <path strokeLinecap="round" d="M12 3.5v1.6M12 18.9v1.6M4.6 12H3M21 12h-1.6M6.2 6.2l1.1 1.1M16.7 16.7l1.1 1.1M17.8 6.2l-1.1 1.1M7.3 16.7l-1.1 1.1" />
    </svg>
  );
}

function IconMoon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15.5 4.2A7.8 7.8 0 1 0 19.8 14 6.2 6.2 0 0 1 15.5 4.2z"
      />
    </svg>
  );
}

function PrefIcon({ pref, className = "h-5 w-5" }: { pref: ThemePref; className?: string }) {
  if (pref === "light") return <IconSun className={className} />;
  if (pref === "dark") return <IconMoon className={className} />;
  return <IconSystem className={className} />;
}

/** Botão compacto do header: alterna sistema → claro → escuro. */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const { pref } = useTheme();
  const next = cycleTheme(pref);
  const label = `Aparência: ${THEME_LABEL[pref].toLowerCase()}. Trocar para ${THEME_LABEL[next].toLowerCase()}`;

  return (
    <button
      type="button"
      onClick={() => applyTheme(next)}
      className={`inline-flex h-11 w-11 items-center justify-center rounded-xl text-[var(--foreground)] hover:bg-[var(--elevated)] ${className}`}
      aria-label={label}
      title={`Aparência: ${THEME_LABEL[pref]}`}
    >
      <PrefIcon pref={pref} />
    </button>
  );
}

/** Controle com as 3 opções, para a gaveta do celular. */
export function ThemeSegmented({ className = "" }: { className?: string }) {
  const { pref } = useTheme();

  return (
    <div className={className}>
      <p className="eyebrow mb-2">Aparência</p>
      <div
        role="radiogroup"
        aria-label="Aparência do site"
        className="grid grid-cols-3 gap-1 rounded-xl border border-[var(--border)] bg-[var(--elevated)] p-1"
      >
        {THEME_PREFS.map((option) => {
          const selected = pref === option;
          return (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => applyTheme(option)}
              className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-medium transition-colors ${
                selected
                  ? "bg-[var(--surface)] text-[var(--foreground)] shadow-sm"
                  : "text-[var(--muted)] hover:text-[var(--foreground)]"
              }`}
            >
              <PrefIcon pref={option} className="h-4 w-4" />
              {THEME_LABEL[option]}
            </button>
          );
        })}
      </div>
    </div>
  );
}
