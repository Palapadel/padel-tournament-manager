// app/(app)/tournaments/new/components/step-format.tsx
"use client";

import { listFormats } from "@/lib/formats/registry";
import type { FormatDefinition } from "@/lib/types";

interface StepFormatProps {
  selectedFormatId: string | null;
  onSelect: (formatId: string) => void;
}

export function StepFormat({ selectedFormatId, onSelect }: StepFormatProps) {
  const formats = listFormats();

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Scegli il formato del torneo che vuoi creare.
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {formats.map((format) => (
          <button
            key={format.id}
            type="button"
            onClick={() => onSelect(format.id)}
            className={`text-left p-5 rounded-xl border transition-all ${
              selectedFormatId === format.id
                ? "border-primary bg-primary/10 shadow-neon"
                : "border-border bg-background hover:border-primary/50 hover:bg-muted/50"
            }`}
          >
            <h3 className="text-base font-semibold text-foreground">
              {format.label}
            </h3>
            <p className="text-xs text-muted-foreground mt-1">
              {format.description}
            </p>
            <div className="mt-4 flex flex-wrap gap-2 text-xs">
              <span className="px-2 py-1 rounded-md bg-secondary text-secondary-foreground">
                {format.requirements.totalUnits} {format.playerMode === "teams" ? "coppie" : "giocatori"}
              </span>
              <span className="px-2 py-1 rounded-md bg-secondary text-secondary-foreground">
                {format.requirements.groupCount} gironi
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}