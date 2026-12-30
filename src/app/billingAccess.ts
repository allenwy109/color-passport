import { useEffect, useSyncExternalStore } from "react";
import { billingSandboxOrigin } from "@/lib/billing-sandbox";

export type Credentials = { sku: string; workspace: string; token: string; id: string };
export type Access = Credentials & { verify(): Promise<boolean> };
export const projectKey = "aiotfy-billing-project";
export let current: Access | null = null;
const listeners = new Set<() => void>();

export function publish(value: Access | null) {
  current = value;
  listeners.forEach(fn => fn());
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}

export function useAccess(season?: string) {
  const access = useSyncExternalStore(subscribe, () => current, () => null);
  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_BILLING_SANDBOX || !billingSandboxOrigin() || !season) return;
    sessionStorage.setItem(projectKey, season);
    if (current && current.workspace !== season) publish(null);
  }, [season]);
  return season && access?.workspace !== season ? null : access;
}
