import type { EnvironmentId } from "@t3tools/contracts";
import { AsyncResult } from "effect/reactivity";
import { T } from "gt-react";
import type { ReactNode } from "react";

import { usePluginClientState } from "./clientStatus";
import { usePluginSnapshot } from "./state";

/** Says why an open plugin panel or screen has nothing to show. `children` covers a disabled plugin. */
export function InactivePluginMessage({
  environmentId,
  pluginId,
  children,
}: {
  readonly environmentId: EnvironmentId;
  readonly pluginId: string | null;
  readonly children: ReactNode;
}) {
  const state = usePluginClientState(environmentId, pluginId);
  const listPending = AsyncResult.isInitial(usePluginSnapshot(environmentId));
  switch (state ?? (listPending ? "loading" : null)) {
    case "awaiting-trust":
      return <T>This plugin needs your approval. Review it in Settings &gt; Plugins.</T>;
    case "loading":
      return <T>Loading plugins...</T>;
    case "error":
      return <T>This plugin failed to start. Check it in Settings &gt; Plugins.</T>;
    case "active":
      return <T>This plugin screen is unavailable.</T>;
    case null:
      return children;
  }
}
