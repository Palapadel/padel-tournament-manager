// app/(app)/tournaments/new/components/step-participants.tsx
//
// Passo 3 del wizard: inserimento dei partecipanti.
// Si adatta al formato scelto (giocatori singoli o coppie fisse).

"use client";

import type { FormatDefinition } from "@/lib/types";

interface StepParticipantsProps {
  format: FormatDefinition;
  playerNames: string[];
  teamNames: string[];
  onChangePlayer: (index: number, name: string) => void;
  onChangeTeam: (index: number, name: string) => void;
}

export function StepParticipants({
  format,
  playerNames,
  teamNames,
  onChangePlayer,
  onChangeTeam,
}: StepParticipantsProps) {
  const isTeams = format.playerMode === "teams";
  const totalNeeded = format.requirements.totalUnits;

  // Scegliamo quale lista usare in base al formato
  const currentList = isTeams ? teamNames : playerNames;
  const onChange = isTeams ? onChangeTeam : onChangePlayer;
  const unitLabel = isTeams ? "Coppia" : "Giocatore";

  // Contiamo quanti nomi validi (non vuoti) ci sono
  const filledCount = currentList.filter((n) => n.trim().length > 0).length;

  return (
    <div className="space-y-6">
      {/* Intestazione con contatore */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">
            Inserisci i nomi {isTeams ? "delle coppie" : "dei giocatori"}.
            {isTeams && " (formato: Nome1 - Nome2)"}
          </p>
        </div>
        <div
          className={`px-3 py-1 rounded-full text-xs font-semibold ${
            filledCount === totalNeeded
              ? "bg-green-500/20 text-green-400 border border-green-500/30"
              : "bg-secondary text-muted-foreground"
          }`}
        >
          {filledCount} / {totalNeeded}
        </div>
      </div>

      {/* Lista degli input */}
      <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
        {Array.from({ length: totalNeeded }).map((_, index) => {
          const value = currentList[index] ?? "";
          const isFilled = value.trim().length > 0;

          return (
            <div key={index} className="flex items-center gap-3">
              {/* Numero progressivo */}
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                  isFilled
                    ? "bg-primary/20 text-primary border border-primary/30"
                    : "bg-secondary text-muted-foreground"
                }`}
              >
                {index + 1}
              </div>

              {/* Campo di testo */}
              <input
                type="text"
                value={value}
                onChange={(e) => onChange(index, e.target.value)}
                placeholder={`${unitLabel} ${index + 1}...`}
                className="flex-1 px-3 py-2 rounded-lg bg-background border border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />

              {/* Icona di spunta se compilato */}
              {isFilled && (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-5 h-5 text-green-400 flex-shrink-0"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}