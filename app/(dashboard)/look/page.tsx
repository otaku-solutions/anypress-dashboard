import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { StoreIcon } from "lucide-react";

import { canChange, getViewer } from "@/auth";
import { getAdminApi } from "@/lib/api/client";
import { TEMPLATE_SITE_TYPES } from "@/lib/store-template";
import { PageHeader } from "@/components/admin/page-header";
import { EmptyState } from "@/components/admin/empty-state";
import { Card } from "@/components/ui/card";
import { LookAndPages } from "./look-and-pages";

export const metadata: Metadata = { title: "Look and Pages" };

/**
 * The storefront's store template (the API's docs/template-content.md): what each site type's new stores start with,
 * and a Playground link to try it. Sellers make and use it with their AI tool; this page shows where it stands.
 */
export default async function LookPage({ searchParams }: { searchParams: Promise<{ product?: string }> }) {
  const { product: productId } = await searchParams;
  const api = getAdminApi();
  const products = await api.products();
  // A customer has one storefront, so their pages open on it.
  const viewer = await getViewer();
  const onlyOne = !viewer?.isAdmin && products.length === 1 ? products[0] : undefined;
  const product = products.find((p) => p.id === productId) ?? onlyOne;

  if (!product) {
    if (products[0]) redirect(`/look?product=${products[0].id}`);
    return (
      <div className="space-y-4 lg:space-y-6">
        <PageHeader title="Look and Pages" />
        <Card>
          <EmptyState icon={StoreIcon} title="No storefronts yet">
            Each storefront has its own look and starter pages. A storefront is set up when a seller or reseller is approved.
          </EmptyState>
        </Card>
      </div>
    );
  }

  const content = await api.templateContent(product.id);
  const types = TEMPLATE_SITE_TYPES.filter((t) => !t.highlevelOnly || product.highlevelAgency || content.some((c) => c.siteType === t.key));

  return (
    <div className="space-y-4 lg:space-y-6">
      <PageHeader
        title="Look and Pages"
        description={`What every new store on ${product.name} starts with. Made with your AI tool, tried on a preview link.`}
      />
      <LookAndPages productId={product.id} types={types} content={content} canPreview={!!viewer && canChange(viewer)} />
    </div>
  );
}
