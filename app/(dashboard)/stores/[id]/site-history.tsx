"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { WordPressLoginButton } from "../../wordpress-login";
import { setTenantHistory } from "../../actions";

/**
 * History and Undo: a save point for each edit, undone in WordPress under Tools > History. Turning it on or off
 * moves the store's database, with one restart, so it asks first. `busy`: another change is running.
 */
export function SiteHistoryPanel({ tenantId, history, canChange, busy }: { tenantId: string; history: boolean; canChange: boolean; busy: boolean }) {
  const router = useRouter();
  const [asking, setAsking] = React.useState(false);
  const [pending, startTransition] = React.useTransition();
  // What the switch asked for, kept while the dialog is open so a refresh can't flip it.
  const [want, setWant] = React.useState(!history);
  const switchRef = React.useRef<HTMLButtonElement>(null);

  const submit = () =>
    startTransition(async () => {
      const result = await setTenantHistory(tenantId, want);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(want ? "Turning History on. The site is back in a few minutes." : "Turning History off. The site is back in a few minutes.");
      setAsking(false);
      router.refresh();
    });

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-0.5">
          <p className="text-sm font-medium">{history ? "History is on" : "History is off"}</p>
          <p className="text-muted-foreground text-sm">
            {history
              ? "Every edit to a page, menu, design or setting is saved. Undo any of them in WordPress under Tools > History."
              : "Turn it on to keep every edit to pages, menus, the design and settings, and undo any of them later."}
          </p>
        </div>
        <Switch
          ref={switchRef}
          checked={history}
          disabled={!canChange || busy || pending}
          onCheckedChange={() => {
            setWant(!history);
            setAsking(true);
          }}
          aria-label="History"
        />
      </div>
      {history && canChange && !busy && <WordPressLoginButton tenantId={tenantId} label="Open WordPress to see History" />}
      <Dialog open={asking} onOpenChange={(next) => !pending && setAsking(next)}>
        <DialogContent
          className="sm:max-w-lg"
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            switchRef.current?.focus();
          }}
        >
          <DialogHeader>
            <DialogTitle>{want ? "Turn History on?" : "Turn History off?"}</DialogTitle>
            <DialogDescription>
              {want
                ? "The site restarts once while it moves to a database that keeps every change. It is usually back in a few minutes."
                : "The site restarts once while it moves back. Its saved edits are no longer shown, and edits can't be undone."}
            </DialogDescription>
          </DialogHeader>
          <p className="text-muted-foreground text-sm">
            Don&apos;t edit the site until it shows Ready again: changes made while it moves are not kept. Backups work the same either way.
          </p>
          <DialogFooter>
            <Button variant="outline" disabled={pending} onClick={() => setAsking(false)}>
              Cancel
            </Button>
            <Button disabled={pending} onClick={submit}>
              {pending && <Spinner />}
              {want ? "Turn on" : "Turn off"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
