import { EnvironmentId } from "@t3tools/contracts";
import { AsyncResult } from "effect/reactivity";
import { expect, it, vi } from "vite-plus/test";

import { act, render } from "../../test/render";
import { type ClientPluginStatus, reportClientStatus } from "./clientStatus";
import { InactivePluginMessage } from "./InactivePluginMessage";
import { usePluginSnapshot } from "./state";

vi.mock("./state", () => ({ usePluginSnapshot: vi.fn() }));

it("follows the plugin's state and asks to enable it only when it is off", async () => {
  vi.mocked(usePluginSnapshot).mockReturnValue(AsyncResult.success({ plugins: [] } as never));
  await using screen = await render(
    <InactivePluginMessage environmentId={EnvironmentId.make("env")} pluginId="notes">
      Enable the plugin
    </InactivePluginMessage>,
  );
  const textFor = async (key: string, state: ClientPluginStatus["state"] | null) => {
    await act(async () => reportClientStatus(key, state && { state, revision: 1 }));
    return screen.container.textContent;
  };

  expect(await textFor("env:other", "error")).toBe("Enable the plugin");
  expect(await textFor("env:notes", "awaiting-trust")).toContain("needs your approval");
  expect(await textFor("env:notes", "loading")).toContain("Loading");
  expect(await textFor("env:notes", "error")).toContain("failed to start");
  expect(await textFor("env:notes", "active")).toContain("unavailable");
  expect(await textFor("env:notes", null)).toBe("Enable the plugin");
});

it("says it is loading until the plugin list arrives", async () => {
  vi.mocked(usePluginSnapshot).mockReturnValue(AsyncResult.initial(true));
  await using screen = await render(
    <InactivePluginMessage environmentId={EnvironmentId.make("env")} pluginId="late">
      Enable the plugin
    </InactivePluginMessage>,
  );
  expect(screen.container.textContent).toContain("Loading");
});
