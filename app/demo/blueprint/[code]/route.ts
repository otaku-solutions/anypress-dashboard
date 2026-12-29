import { askedLanguage } from "@/lib/demo-language";
import { prospectBlueprint, prospectDemo } from "@/lib/prospect-demo";

/** A prospect demo's Playground blueprint, which demo.anypress.site loads (blueprint-url) for the seller's demo page; ?lang= for a language. */
export async function GET(request: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const demo = await prospectDemo(code);
  const lang = askedLanguage(new URL(request.url).searchParams.get("lang"));
  const blueprint = demo ? await prospectBlueprint(demo, lang) : null;
  const headers = { "Access-Control-Allow-Origin": "*", "X-Robots-Tag": "noindex, nofollow", "Cache-Control": "public, max-age=300" };
  if (!blueprint) return Response.json({ message: "Not found" }, { status: 404, headers: { ...headers, "Cache-Control": "no-store" } });
  // A language was asked for but left out (wordpress.org's list couldn't be read): the English demo isn't kept, so
  // the next open tries the language again.
  const steps = Array.isArray(blueprint.steps) ? (blueprint.steps as { step?: string }[]) : [];
  const untranslated = lang !== null && !steps.some(({ step }) => step === "setSiteLanguage");
  return Response.json(blueprint, { headers: untranslated ? { ...headers, "Cache-Control": "no-store" } : headers });
}
