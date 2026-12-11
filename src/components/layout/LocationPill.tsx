import { ChevronDown, LocateFixed, MapPin } from "lucide-react";
import { useState } from "react";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SAVED_LOCATIONS } from "@/data/mock";
import { useRescue } from "@/lib/rescue-store";
import { cn } from "@/lib/utils";

export function LocationPill({ className }: { className?: string }) {
  const { location, setLocation } = useRescue();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const results = SAVED_LOCATIONS.filter((item) =>
    item.label.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            "focus-ring group flex max-w-[62vw] items-center gap-2 rounded-full border border-surface-foreground/15 bg-surface-foreground/10 px-3 py-2 text-left transition-colors hover:bg-surface-foreground/20 sm:max-w-none",
            className,
          )}
        >
          <MapPin className="size-4 shrink-0 text-accent" aria-hidden="true" />
          <span className="min-w-0">
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-surface-foreground/60">
              Your location
            </span>
            <span className="block truncate text-sm font-semibold text-surface-foreground">
              {location.label}
            </span>
          </span>
          <ChevronDown className="size-4 shrink-0 text-surface-foreground/60" aria-hidden="true" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[min(92vw,22rem)] rounded-2xl p-3">
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search area, street or landmark"
          aria-label="Search location"
          className="h-11 rounded-xl"
        />
        <Button
          variant="ghost"
          className="mt-2 h-10 w-full justify-start rounded-xl text-accent-foreground"
          onClick={() => {
            setLocation(SAVED_LOCATIONS[0]!);
            setOpen(false);
          }}
        >
          <LocateFixed className="size-4 text-accent" aria-hidden="true" />
          Use my current location
        </Button>
        <div className="mt-1 max-h-56 overflow-y-auto">
          {results.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => {
                setLocation(item);
                setOpen(false);
              }}
              className="focus-ring flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm transition-colors hover:bg-secondary"
            >
              <MapPin className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </button>
          ))}
          {results.length === 0 ? (
            <p className="px-3 py-4 text-sm text-muted-foreground">No saved place matches that.</p>
          ) : null}
        </div>
      </PopoverContent>
    </Popover>
  );
}
