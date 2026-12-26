"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

/** Placeholder: there is no payment yet. Premium is turned on by TrackMarg support. */
export function UpgradeDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>TrackMarg Premium</DialogTitle>
        </DialogHeader>
        <p>Premium adds:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>10 more bill themes</li>
          <li>Any colour you like</li>
          <li>A centred logo and a watermark</li>
          <li>Bills without the TrackMarg line</li>
        </ul>
        <p className="text-muted-foreground">
          Online payment is not available yet. Please contact TrackMarg support to turn Premium on. GST details, customer
          signatures and PDF download are always free.
        </p>
        <Button type="button" size="lg" className="h-12 text-base" onClick={() => onOpenChange(false)}>
          OK
        </Button>
      </DialogContent>
    </Dialog>
  );
}
