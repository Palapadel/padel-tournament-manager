// app/(app)/tournaments/new/components/step-review.tsx
//
// Passo 5 del wizard: riepilogo finale prima della creazione.

"use client";

import type { WizardDraft } from "@/lib/types";
import { getFormat } from "@/lib/formats/registry";

interface StepReviewProps {
  draft: WizardDraft;
}

export function StepReview({ draft }: StepReviewProps) {
  if (!draft.formatId) return null;
  const format = getFormat(draft.formatId);
  if (!format) return null;

  const isTeams = format.playerMode === "teams";
  const participants = isTeams ? draft.teamNames : draft.playerNames;
  const unitLabel = isTeams ? "coppie" : "giocatori";

  return (
    <div className="space-y-6 animate-fade-in">
      <p className="text-sm text-muted-foreground">
        Controlla i dati prima di creare il torneo. Se qualcosa non va, puoi
        tornare indietro con il pulsante &quot;Indietro&quot;.
      </p>

      <div className="space-y-4">
        {/* Sezione Informazioni */}
        <div className="bg-background border border-border rounded-lg p-4 space-y-3">
          <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <span className="w-1 h-4 bg-primary rounded-full"></span>
            Informazioni
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground block text-xs">Nome</span>
              <span className="text-foreground font-medium">{draft.name}</span>
            </div>
            <div>
              <span className="text-muted-foreground block text-xs">Formato</span>
              <span className="text-foreground font-medium">{format.label}</span>
            </div>
            {draft.location && (
              <div>
                <span className="text-muted-foreground block text-xs">Luogo</span>
                <span className="text-foreground">{draft.location}</span>
              </div>
            )}
            {(draft.startDate || draft.endDate) && (
              <div>
                <span className="text-muted-foreground block text-xs">Date</span>
                <span className="text-foreground">
                  {draft.startDate || "?"} {draft.endDate ? `→ ${draft.endDate}` : ""}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Sezione Partecipanti */}
        <div className="bg-background border border-border rounded-lg p-4 space-y-3">
          <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <span className="w-1 h-4 bg-primary rounded-full"></span>
            Partecipanti ({participants.length} {unitLabel})
          </h3>
          <div className="flex flex-wrap gap-2">
            {participants.map((p, i) => (
              <span
                key={i}
                className="px-2 py-1 bg-secondary text-secondary-foreground rounded-md text-xs"
              >
                {p}
              </span>
            ))}
          </div>
        </div>

        {/* Sezione Campi */}
        <div className="bg-background border border-border rounded-lg p-4 space-y-3">
          <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <span className="w-1 h-4 bg-primary rounded-full"></span>
            Campi ({draft.courtNames.length})
          </h3>
          <div className="flex flex-wrap gap-2">
            {draft.courtNames.map((c, i) => (
              <span
                key={i}
                className="px-2 py-1 bg-secondary text-secondary-foreground rounded-md text-xs"
              >
                {c}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}