import { describe, expect, it } from "vite-plus/test";

import { pluginSlashCommandItems, searchSlashCommandItems } from "./composerSlashCommandSearch";

describe("pluginSlashCommandItems", () => {
  const actions = [
    { id: "notes", title: "Open notes", slashCommand: "notes", requiresThread: true, run() {} },
    { id: "probe", title: "Open probe", slashCommand: "probe", run() {} },
  ];

  it("lists thread-only commands on a new draft with the reason they are blocked", () => {
    expect(
      pluginSlashCommandItems(actions, "Send a message first").map((item) => [
        item.label,
        item.description,
        item.unavailableReason,
      ]),
    ).toEqual([
      ["/notes", "Open notes", "Send a message first"],
      ["/probe", "Open probe", null],
    ]);
  });

  it("searches a blocked command by its own text, not by the reason", () => {
    const items = pluginSlashCommandItems(actions, "Send a message first");
    const search = (query: string) => searchSlashCommandItems(items, query).map((item) => item.id);
    expect(search("message")).toEqual([]);
    expect(search("send")).toEqual([]);
    expect(search("open notes")).toEqual(["plugin-command:notes"]);
  });

  it("offers every command once a thread exists", () => {
    expect(pluginSlashCommandItems(actions, null).map((item) => item.unavailableReason)).toEqual([
      null,
      null,
    ]);
  });
});
