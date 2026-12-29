import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { HttpAdminApi } from "./http";

const access = async () => ({ prefix: "/admin" as const, headers: { Authorization: "Bearer test" } });

afterEach(() => vi.unstubAllGlobals());

describe("webhookDeliveries", () => {
  it("asks for the pages after the first at once, and keeps them in order", async () => {
    const total = 1000;
    let open = 0;
    let mostOpen = 0;
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: URL) => {
        const page = Number(url.searchParams.get("page"));
        open++;
        mostOpen = Math.max(mostOpen, open);
        await new Promise((resolve) => setTimeout(resolve, page === 1 ? 0 : 20));
        open--;
        const items = Array.from({ length: 200 }, (_, i) => ({ id: `${page}-${i}` }));
        return new Response(JSON.stringify({ items, total, page, pageSize: 200 }), { status: 200 });
      })
    );
    const api = new HttpAdminApi("https://api.example", access);
    const { items, total: answered } = await api.webhookDeliveries();
    expect(answered).toBe(total);
    expect(items).toHaveLength(1000);
    expect(items[0]).toMatchObject({ id: "1-0" });
    expect(items[999]).toMatchObject({ id: "5-199" });
    expect(mostOpen).toBe(4);
  });
});

describe("versionPreview", () => {
  it("asks the API for one version's Playground link for one site type", async () => {
    const asked: { url: string; method: string }[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: URL, init: RequestInit) => {
        asked.push({ url: String(url), method: String(init.method) });
        const blueprintUrl = "https://api.example/demos/template-versions/templates-v1.1.87/online-store";
        return new Response(
          JSON.stringify({ siteType: "online-store", tag: "templates-v1.1.87", url: `https://demo.anypress.site/?mode=seamless&blueprint-url=${encodeURIComponent(blueprintUrl)}`, blueprintUrl }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      })
    );
    const api = new HttpAdminApi("https://api.example", access);
    const preview = await api.versionPreview("11111111-1111-4111-8111-111111111111", "22222222-2222-4222-8222-222222222222", "online-store");
    expect(asked).toEqual([
      { url: "https://api.example/admin/products/11111111-1111-4111-8111-111111111111/versions/22222222-2222-4222-8222-222222222222/preview/online-store", method: "POST" }
    ]);
    expect(preview).toEqual({
      siteType: "online-store",
      tag: "templates-v1.1.87",
      url: "https://demo.anypress.site/?mode=seamless&blueprint-url=https%3A%2F%2Fapi.example%2Fdemos%2Ftemplate-versions%2Ftemplates-v1.1.87%2Fonline-store"
    });
  });

  it("passes on why a version has no preview", async () => {
    const message = "v1.1.10 wasn't published from a template release, so it has no Playground preview.";
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ statusCode: 409, message }), { status: 409, headers: { "Content-Type": "application/json" } })));
    const api = new HttpAdminApi("https://api.example", access);
    await expect(api.versionPreview("11111111-1111-4111-8111-111111111111", "22222222-2222-4222-8222-222222222222", "website")).rejects.toThrow(message);
  });
});
