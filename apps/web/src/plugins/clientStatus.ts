import type { EnvironmentId } from "@t3tools/contracts";
import { useSyncExternalStore } from "react";

import { pluginSharedState } from "./features";

export interface ClientPluginStatus {
  readonly state: "awaiting-trust" | "loading" | "active" | "error";
  readonly revision: number;
  readonly error?: string;
}

export const clientStatuses = pluginSharedState("client-statuses", () => ({
  snapshot: new Map<string, ClientPluginStatus>() as ReadonlyMap<string, ClientPluginStatus>,
  listeners: new Set<() => void>(),
  nextGeneration: 0,
}));

export function reportClientStatus(key: string, status: ClientPluginStatus | null) {
  const previous = clientStatuses.snapshot.get(key);
  if (
    previous?.state === status?.state &&
    previous?.revision === status?.revision &&
    previous?.error === status?.error
  )
    return;
  const next = new Map(clientStatuses.snapshot);
  if (status === null) next.delete(key);
  else next.set(key, status);
  clientStatuses.snapshot = next;
  for (const listener of clientStatuses.listeners) listener();
}

function subscribeClientStatuses(listener: () => void) {
  clientStatuses.listeners.add(listener);
  return () => {
    clientStatuses.listeners.delete(listener);
  };
}

export function usePluginClientStatuses(environmentId: EnvironmentId | null) {
  const snapshot = useSyncExternalStore(
    subscribeClientStatuses,
    () => clientStatuses.snapshot,
    () => clientStatuses.snapshot,
  );
  return new Map(
    [...snapshot]
      .filter(([key]) => key.startsWith(`${environmentId}:`))
      .map(([key, value]) => [key.slice(String(environmentId).length + 1), value]),
  );
}

/** Null when this client does not run the plugin, for example because it is disabled. */
export function usePluginClientState(environmentId: EnvironmentId, pluginId: string | null) {
  return useSyncExternalStore(
    subscribeClientStatuses,
    () => clientStatuses.snapshot.get(`${environmentId}:${pluginId}`)?.state ?? null,
    () => null,
  );
}
