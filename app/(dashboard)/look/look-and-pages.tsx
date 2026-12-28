"use client";

import * as React from "react";
import { ExternalLinkIcon, PaintbrushIcon } from "lucide-react";
import { toast } from "sonner";

import type { TemplateContentSummary, TemplatePreview } from "@/lib/api/types";
import { templatePrompt } from "@/lib/store-template";
import { formatDate } from "@/lib/format";
import { EmptyState } from "@/components/admin/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { CopyButton } from "../sell/kit-ui";
import { previewTemplate, type ActionResult } from "../actions";

const PROMPT = templatePrompt("Using the AnyPress connector,");

const STEPS = [
  "Copy the prompt into your AI tool (Claude, ChatGPT or any app with the AnyPress connector) and fill in the brackets.",
  "It builds the look and pages from the AnyPress theme, then sends you a preview link.",
  "Open the preview, here or from the chat, and ask for changes until it looks right.",
  "Tell it “use it for my stores”. New stores of that type get it from then on; your existing stores keep their look unless you ask."
];

/** Where each site type's template stands, with its preview, and how to make or change one. */
export function LookAndPages({ productId, types, content, canPreview }: { productId: string; types: { key: string; label: string }[]; content: TemplateContentSummary[]; canPreview: boolean }) {
  const made = types.filter((t) => content.some((c) => c.siteType === t.key));
  return (
    <div className="grid items-start gap-4 lg:grid-cols-3 lg:gap-6">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Site types</CardTitle>
          <CardDescription>What a new store of each type starts with.</CardDescription>
        </CardHeader>
        <CardContent>
          {made.length ? (
            <ul className="divide-border/60 divide-y" data-testid="template-site-types">
              {types.map((t) => (
                <SiteTypeRow key={t.key} productId={productId} canPreview={canPreview} label={t.label} siteType={t.key} found={content.find((c) => c.siteType === t.key)} />
              ))}
            </ul>
          ) : (
            <EmptyState icon={PaintbrushIcon} title="No look of your own yet" action={<CopyButton text={PROMPT} label="the prompt" />}>
              New stores get the AnyPress template&rsquo;s own look and pages. Make your own with your AI tool: copy the prompt and paste it in.
            </EmptyState>
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Make it with your AI tool</CardTitle>
          <CardDescription>Set up the AnyPress connector on the Integrations page first.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <ol className="space-y-2">
            {STEPS.map((step, i) => (
              <li key={step} className="bg-muted flex gap-2.5 rounded-[5px] px-3 py-2 text-[13px]">
                <span className="border-muted-foreground mt-px grid size-5 shrink-0 place-items-center rounded-full border-[1.5px] text-[11px] font-semibold">{i + 1}</span>
                {step}
              </li>
            ))}
          </ol>
          <pre className="bg-muted max-h-48 overflow-auto rounded-[5px] p-3 font-sans text-[13px] whitespace-pre-wrap">{PROMPT}</pre>
          <CopyButton text={PROMPT} label="the prompt" />
        </CardContent>
      </Card>
    </div>
  );
}

function SiteTypeRow({ productId, siteType, label, found, canPreview }: { productId: string; siteType: string; label: string; found?: TemplateContentSummary; canPreview: boolean }) {
  const [opening, setOpening] = React.useState(false);

  async function open() {
    // Open the tab now, while the click still counts, then point it at the link once the API answers.
    const tab = window.open("", "_blank");
    setOpening(true);
    const result = await previewTemplate(productId, siteType)
      .catch((): ActionResult<TemplatePreview> => ({ ok: false, error: "The dashboard lost its connection. Try again." }))
      .finally(() => setOpening(false));
    if (!result.ok) {
      tab?.close();
      toast.error(result.error);
      return;
    }
    if (tab) tab.location.href = result.data.url;
    else window.location.href = result.data.url;
    if (result.data.leftOut.length) toast.info(`The preview leaves out your uploaded plugins (${result.data.leftOut.join(", ")}); stores still get them.`);
  }

  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
      <div className="w-full min-w-0 sm:w-auto sm:flex-1">
        <p className="font-medium">{label}</p>
        <p className="text-muted-foreground text-[13px]">
          {found ? `${found.pages.map((p) => p.title).join(", ")}${found.kit ? ` · ${found.kit[0]!.toUpperCase()}${found.kit.slice(1)} kit` : ""}` : "The AnyPress template’s own look and pages"}
        </p>
      </div>
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2 sm:flex-none">
        {found ? (
          <>
            {found.inUse ? <Badge variant="success">In use</Badge> : <Badge variant="warning">Draft, not in use yet</Badge>}
            {found.shared && <Badge variant="info">From your reseller</Badge>}
            <span className="text-muted-foreground text-[13px] whitespace-nowrap">Changed {formatDate(found.dateChanged)}</span>
          </>
        ) : (
          <Badge variant="outline">Not made</Badge>
        )}
      </div>
      {canPreview && (
        <Button variant="outline" size="sm" onClick={open} disabled={opening} aria-label={`Preview the ${label} template`}>
          {opening ? <Spinner data-icon="inline-start" /> : <ExternalLinkIcon data-icon="inline-start" />}
          Preview
        </Button>
      )}
    </li>
  );
}
