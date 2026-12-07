// app/(app)/tournaments/new/components/step-courts.tsx
//
// Passo 4 del wizard: nomi dei campi da gioco.

"use client";

import type { FormatDefinition } from "@/lib/types";

interface StepCourtsProps {
  format: FormatDefinition;
  courtNames: string[];
  onChangeCourt: (index: number, name: string) => void;
}

export function StepCourts({ format, courtNames, onChangeCourt }: StepCourtsProps) {
  const totalCourts = format.requirements.courtCount;

  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        Dai un nome ai campi da gioco che verranno utilizzati per il torneo.
      </p>

      <div className="space-y-3">
        {Array.from({ length: totalCourts }).map((_, index) => {
          const value = courtNames[index] ?? "";
          const isFilled = value.trim().length > 0;

          return (
            <div key={index} className="flex items-center gap-3">
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                  isFilled
                    ? "bg-primary/20 text-primary border border-primary/30"
                    : "bg-secondary text-muted-foreground"
                }`}
              >
                {index + 1}
              </div>

              <input
                type="text"
                value={value}
                onChange={(e) => onChangeCourt(index, e.target.value)}
                placeholder={`Es. Campo ${index + 1}, Centrale, Coperto...`}
                className="flex-1 px-3 py-2 rounded-lg bg-background border border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}