import { describe, it, expect, vi, beforeEach } from "vitest";
import { logCook } from "./cook-log";
import { loadRecipe } from "./recipe-store";
import { parseRecipe } from "./markdown";

const MD = `---
title: Soup
slug: soup
tags: []
ingredients:
  - 1 onion
cook_log:
  - date: 2026-01-05
    notes: First go
created: 2026-01-01
updated: 2026-01-05
---

## Method

Simmer.
`;

describe("logCook", () => {
  beforeEach(() => vi.restoreAllMocks());

  it("appends an entry to the latest file and commits it with that file's sha", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockImplementation(async (_url, init) =>
      init?.method === "PUT"
        ? new Response(JSON.stringify({ content: { sha: "new" } }))
        : new Response(JSON.stringify({ content: btoa(MD), sha: "old" }))
    );

    const updated = await logCook("soup", "  More salt ", "tok", "2026-11-29");

    expect(updated.cook_log).toEqual([
      { date: "2026-01-05", notes: "First go" },
      { date: "2026-11-29", notes: "More salt" },
    ]);
    const put = fetchSpy.mock.calls.find(([, init]) => init?.method === "PUT")!;
    const body = JSON.parse(put[1]!.body as string);
    expect(body.sha).toBe("old");
    const saved = parseRecipe(atob(body.content));
    expect(saved.cook_log).toHaveLength(2);
    expect(saved.updated).toBe("2026-11-29");
    expect(saved.body).toContain("Simmer.");

    // The recipe page shows the new entry without waiting for the deploy.
    fetchSpy.mockClear();
    expect((await loadRecipe("soup")).cook_log).toHaveLength(2);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("does not record the entry when the save fails", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(async (_url, init) =>
      init?.method === "PUT"
        ? new Response("conflict", { status: 409 })
        : new Response(JSON.stringify({ content: btoa(MD.replace(/soup/g, "stew")), sha: "old" }))
    );
    await expect(logCook("stew", "", "tok")).rejects.toThrow(/409/);
  });
});
