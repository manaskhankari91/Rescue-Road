import { LocateFixed, MapPin, Pencil } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { MapPreview } from "@/components/rescue/MapPreview";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { SAVED_LOCATIONS } from "@/data/mock";
import { useRescue } from "@/lib/rescue-store";

export function LocationCard() {
  const { location, setLocation } = useRescue();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const results = SAVED_LOCATIONS.filter((item) =>
    item.label.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-card">
      <MapPreview location={location} className="h-44 rounded-none border-0 sm:h-52" />

      <div className="p-4 sm:p-5">
        <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Pickup / breakdown location
        </p>
        <p className="mt-1.5 flex items-center gap-2 text-base font-bold text-card-foreground">
          <MapPin className="size-4 shrink-0 text-accent" aria-hidden="true" />
          {location.label}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">Your current vehicle location</p>

        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <Button
            variant="secondary"
            className="h-11 flex-1 rounded-xl font-semibold"
            onClick={() => {
              setLocation(SAVED_LOCATIONS[0]!);
              toast.success("Using your current location", {
                description: SAVED_LOCATIONS[0]!.label,
              });
            }}
          >
            <LocateFixed className="size-4 text-accent" aria-hidden="true" />
            Use current location
          </Button>
          <Button
            variant="outline"
            className="h-11 flex-1 rounded-xl font-semibold"
            onClick={() => setOpen(true)}
          >
            <Pencil className="size-4" aria-hidden="true" />
            Change location
          </Button>
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="rounded-3xl sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Set breakdown location</DialogTitle>
            <DialogDescription>
              Pick a saved place or search an area. Real map search connects later.
            </DialogDescription>
          </DialogHeader>
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search area, street or landmark"
            aria-label="Search location"
            className="h-12 rounded-xl"
          />
          <div className="max-h-64 space-y-1 overflow-y-auto">
            {results.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  setLocation(item);
                  setOpen(false);
                  toast.success("Location updated", { description: item.label });
                }}
                className="focus-ring flex w-full items-center gap-2 rounded-xl px-3 py-3 text-left text-sm transition-colors hover:bg-secondary"
              >
                <MapPin className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </button>
            ))}
            {results.length === 0 ? (
              <p className="px-3 py-6 text-center text-sm text-muted-foreground">
                No saved place matches that.
              </p>
            ) : null}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
