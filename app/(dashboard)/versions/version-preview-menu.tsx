"use client";

import * as React from "react";
import { ChevronDownIcon, ExternalLinkIcon } from "lucide-react";

import type { Version } from "@/lib/api/types";
import { TEMPLATE_SITE_TYPES } from "@/lib/store-template";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Spinner } from "@/components/ui/spinner";
import { previewVersion } from "../actions";
import { openPreview } from "../open-preview";

/**
 * Preview: the version on WordPress Playground as a new store of the site type picked, built from the template release
 * the version was made from. Nothing is made on the server. A version made by hand has none, and the API says so.
 */
export function VersionPreviewMenu({ productId, version }: { productId: string; version: Version }) {
  const [opening, setOpening] = React.useState(false);

  async function open(siteType: string) {
    setOpening(true);
    await openPreview(() => previewVersion(productId, version.id, siteType)).finally(() => setOpening(false));
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild disabled={opening}>
        <Button variant="outline" size="sm" aria-label={`Preview ${version.name}`}>
          {opening ? <Spinner data-icon="inline-start" /> : <ExternalLinkIcon data-icon="inline-start" />}
          <span className="max-sm:sr-only">Preview</span>
          <ChevronDownIcon data-icon="inline-end" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-52">
        <DropdownMenuLabel className="whitespace-nowrap">Open {version.name} as a new store</DropdownMenuLabel>
        {TEMPLATE_SITE_TYPES.map((t) => (
          <DropdownMenuItem key={t.key} className="whitespace-nowrap" onSelect={() => open(t.key)}>
            {t.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
