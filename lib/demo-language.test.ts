import { describe, expect, it, vi } from "vitest";

import { askedLanguage, CORE_TRANSLATIONS_URL, languageStep } from "./demo-language";

vi.mock("server-only", () => ({}));

const LIST = { translations: [{ language: "es_ES" }, { language: "es_MX" }, { language: "de_DE" }, { language: "pt_BR" }] };

describe("askedLanguage", () => {
  it.each([
    ["es", "es"],
    ["es_MX", "es_MX"],
    ["es-MX", "es_MX"],
    ["de_DE_formal", "de_DE_formal"],
    ["browser", "browser"]
  ])("takes %s", (value, lang) => expect(askedLanguage(value)).toBe(lang));

  it.each([null, "", "en", "en_US", "<script>", "../x", "es MX"])("ignores %s", (value) => expect(askedLanguage(value)).toBeNull());
});

describe("languageStep", () => {
  it("is Playground's setSiteLanguage step for a language WordPress has", () => {
    expect(languageStep("es_MX", LIST)).toEqual({ step: "setSiteLanguage", language: "es_MX", progress: { caption: "Translating the site" } });
    expect(languageStep("pt", LIST)?.language).toBe("pt");
  });

  it("leaves the demo in English for a language WordPress doesn't have, or no list", () => {
    expect(languageStep("xx", LIST)).toBeNull();
    expect(languageStep("es", null)).toBeNull();
    expect(languageStep(null, LIST)).toBeNull();
  });

  it("leaves the demo in English when the list isn't the shape wordpress.org sends", () => {
    expect(languageStep("es", { translations: "es_ES" } as never)).toBeNull();
    expect(languageStep("es", { translations: [null, { language: 4 }] } as never)).toBeNull();
  });

  it("always lets Playground pick from the browser's languages", () => {
    expect(languageStep("browser", null)?.language).toBe("browser");
  });
});

describe("prospectBlueprint", () => {
  it("puts the language step last, after the prospect's own steps", async () => {
    const { prospectBlueprint } = await import("./prospect-demo");
    const fetchMock = vi.fn(async (url: string | URL) =>
      Response.json(String(url) === CORE_TRANSLATIONS_URL ? LIST : { steps: [{ step: "login" }] })
    );
    vi.stubGlobal("fetch", fetchMock);
    const demo = { company: "Acme", productId: null, route: "website", siteType: "website", kit: null, brand: null } as never;
    const spanish = (await prospectBlueprint(demo, "es")) as { steps: { step: string; language?: string }[] };
    expect(spanish.steps.map((s) => s.step)).toEqual(["login", "writeFile", "runPHP", "setSiteLanguage"]);
    expect(spanish.steps.at(-1)?.language).toBe("es");
    const english = (await prospectBlueprint(demo)) as { steps: { step: string }[] };
    expect(english.steps.map((s) => s.step)).toEqual(["login", "writeFile", "runPHP"]);
    vi.unstubAllGlobals();
  });

  it("doesn't wait on wordpress.org's list for the browser's languages", async () => {
    const { prospectBlueprint } = await import("./prospect-demo");
    const fetchMock = vi.fn(async (url: string | URL) => Response.json(String(url) === CORE_TRANSLATIONS_URL ? LIST : { steps: [] }));
    vi.stubGlobal("fetch", fetchMock);
    const demo = { company: "Acme", productId: null, route: "website", siteType: "website", kit: null, brand: null } as never;
    const browser = (await prospectBlueprint(demo, "browser")) as { steps: { step: string }[] };
    expect(browser.steps.at(-1)?.step).toBe("setSiteLanguage");
    expect(fetchMock.mock.calls.map(([url]) => String(url))).not.toContain(CORE_TRANSLATIONS_URL);
    vi.unstubAllGlobals();
  });
});

describe("GET /demo/blueprint/[code]", () => {
  const demo = { company: "Acme", productId: null, route: "website", siteType: "website", kit: null, brand: null };
  const open = async (lang: string, list: unknown) => {
    vi.resetModules();
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string | URL) => {
        const address = String(url);
        if (address === CORE_TRANSLATIONS_URL) return list === null ? new Response("down", { status: 503 }) : Response.json(list);
        if (address.includes("/demos/prospects/")) return Response.json(demo);
        return Response.json({ steps: [{ step: "login" }] });
      })
    );
    vi.stubEnv("WAAS_API_URL", "https://api.example.test");
    const code = "p_0123456789abcdef";
    const { GET } = await import("@/app/demo/blueprint/[code]/route");
    const response = await GET(new Request(`https://app.anypress.io/demo/blueprint/${code}?lang=${lang}`), { params: Promise.resolve({ code }) });
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    return response;
  };

  it("keeps a translated demo for five minutes", async () => {
    const response = await open("es", LIST);
    expect(response.headers.get("Cache-Control")).toBe("public, max-age=300");
  });

  it("doesn't keep the English demo when the language couldn't be checked", async () => {
    const response = await open("es", null);
    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
  });
});
