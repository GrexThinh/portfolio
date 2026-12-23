// The topic and name a visitor picks, shared by the closing section and the contact form.
// Kept in this browser tab only (sessionStorage).

import { useMemo, useSyncExternalStore } from "react";

export const TOPICS = ["A full-time role", "An interview", "A freelance project", "Something else"];
export type Brief = { topic: string; name: string };

const KEY = "brief";
const listeners = new Set<() => void>();
let memory = "{}";

function read(): string {
  try {
    return window.sessionStorage.getItem(KEY) || memory;
  } catch {
    return memory;
  }
}
function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}
function parse(raw: string): Brief {
  try {
    const v = JSON.parse(raw) as Partial<Brief> | null;
    return { topic: String(v?.topic || ""), name: String(v?.name || "") };
  } catch {
    return { topic: "", name: "" };
  }
}

export function saveBrief(patch: Partial<Brief>) {
  memory = JSON.stringify({ ...parse(read()), ...patch });
  try {
    window.sessionStorage.setItem(KEY, memory);
  } catch {}
  listeners.forEach((fn) => fn());
}

export function useBrief(): Brief {
  const raw = useSyncExternalStore(subscribe, read, () => "{}");
  return useMemo(() => parse(raw), [raw]);
}
