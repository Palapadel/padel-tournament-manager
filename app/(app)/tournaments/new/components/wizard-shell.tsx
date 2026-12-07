// app/(app)/tournaments/new/components/wizard-shell.tsx
"use client";

import { useMemo, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import type { WizardDraft, WizardStepId } from "@/lib/types";
import { generateId, saveTournament } from "@/lib/storage";
import { getFormat } from "@/lib/formats/registry";
import { StepFormat } from "./step-format";
import { StepInfo } from "./step-info";
import { StepParticipants } from "./step-participants";
import { StepCourts } from "./step-courts";
import { StepReview } from "./step-review";

const STEPS: { id: WizardStepId; label: string }[] = [
  { id: "format", label: "Formato" },
  { id: "info", label: "Informazioni" },
  { id: "participants", label: "Partecipanti" },
  { id: "courts", label: "Campi" },
  { id: "review", label: "Riepilogo" },
];

function makeInitialDraft(): WizardDraft {
  return {
    formatId: null,
    name: "",
    description: "",
    location: "",
    startDate: "",
    endDate: "",
    playerNames: [],
    teamNames: [],
    courtNames: [],
    configOverrides: {},
  };
}

export function WizardShell() {
  const router = useRouter();
  const [stepIndex, setStepIndex] = useState(0);
  const [draft, setDraft] = useState<WizardDraft>(makeInitialDraft);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const currentStep = STEPS[stepIndex];

  useEffect(() => {
    if (currentStep.id === "courts" && draft.formatId) {
      const format = getFormat(draft.formatId);
      if (format && draft.courtNames.length === 0) {
        const defaultNames = Array.from(
          { length: format.requirements.courtCount },
          (_, i) => `Campo ${i + 1}`
        );
        setDraft((d) => ({ ...d, courtNames: defaultNames }));
      }
    }
  }, [currentStep.id, draft.formatId, draft.courtNames.length]);

  const canProceed = useMemo(() => {
    switch (currentStep.id) {
      case "format":
        return draft.formatId !== null;
      case "info":
        return draft.name.trim().length > 0;
      case "participants": {
        const format = draft.formatId ? getFormat(draft.formatId) : null;
        if (!format) return false;
        if (format.playerMode === "teams") {
          return draft.teamNames.filter((n) => n.trim().length > 0).length === format.requirements.totalUnits;
        }
        return draft.playerNames.filter((n) => n.trim().length > 0).length === format.requirements.totalUnits;
      }
      case "courts":
        return draft.courtNames.length > 0 && draft.courtNames.every(n => n.trim().length > 0);
      case "review":
        return true;
    }
  }, [currentStep.id, draft]);

  function goNext() {
    setError(null);
    if (!canProceed) return;
    if (stepIndex < STEPS.length - 1) setStepIndex((i) => i + 1);
  }

  function goBack() {
    setError(null);
    if (stepIndex > 0) setStepIndex((i) => i - 1);
  }

  function updateInfoField(field: string, value: string) {
    setDraft((d) => ({ ...d, [field]: value }));
  }

  function updatePlayer(index: number, name: string) {
    setDraft((d) => {
      const playerNames = [...d.playerNames];
      playerNames[index] = name;
      return { ...d, playerNames };
    });
  }

  function updateTeam(index: number, name: string) {
    setDraft((d) => {
      const teamNames = [...d.teamNames];
      teamNames[index] = name;
      return { ...d, teamNames };
    });
  }

  function updateCourt(index: number, name: string) {
    setDraft((d) => {
      const courtNames = [...d.courtNames];
      courtNames[index] = name;
      return { ...d, courtNames };
    });
  }

  async function handleCreate() {
    setError(null);
    if (!draft.formatId) return setError("Nessun formato selezionato.");
    const format = getFormat(draft.formatId);
    if (!format) return setError(`Formato sconosciuto: "${draft.formatId}".`);

    const participantCount = format.playerMode === "teams" ? draft.teamNames.length : draft.playerNames.length;
    if (participantCount !== format.requirements.totalUnits) {
      return setError(`Il formato richiede ${format.requirements.totalUnits} partecipanti, ne hai inseriti ${participantCount}.`);
    }

    try {
      setSubmitting(true);
      const id = generateId();
      const now = new Date().toISOString();
      
      const courts = draft.courtNames.map((name, i) => ({ id: `court-${i + 1}`, name }));
      const config = {
        formatId: format.id,
        courts,
        scoring: format.defaults.scoring,
        tiebreakOrder: format.defaults.tiebreakOrder,
        matchDurationMinutes: format.defaults.matchDurationMinutes,
        finalSetTo: format.defaults.finalSetTo,
        goldenPoint: format.defaults.goldenPoint,
        tieBreakTo: format.defaults.tieBreakTo,
        ...draft.configOverrides,
      };

      const tournament = {
        id,
        name: draft.name.trim(),
        description: draft.description.trim() || undefined,
        location: draft.location.trim() || undefined,
        startDate: draft.startDate || undefined,
        endDate: draft.endDate || undefined,
        status: "draft" as const,
        formatId: format.id,
        players: format.playerMode === "individual" ? draft.playerNames.map((name, i) => ({ id: `player-${i + 1}`, name })) : [],
        teams: format.playerMode === "teams" ? draft.teamNames.map((name, i) => ({ id: `team-${i + 1}`, name, playerIds: [`player-${i * 2 + 1}`, `player-${i * 2 + 2}`] as [string, string] })) : [],
        groups: [],
        finalStages: [],
        config,
        createdAt: now,
        updatedAt: now,
      };

      // QUI ASPETTIAMO IL SALVATAGGIO SU SUPABASE
      await saveTournament(tournament);
      router.push(`/tournaments`);
    } catch (e) {
      setSubmitting(false);
      setError(e instanceof Error ? e.message : "Errore sconosciuto.");
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-2">
        {STEPS.map((s, i) => (
          <div key={s.id} className="flex items-center gap-2 flex-1">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${i === stepIndex ? "bg-primary text-white shadow-neon" : i < stepIndex ? "bg-primary/40 text-white" : "bg-secondary text-muted-foreground"}`}>
              {i + 1}
            </div>
            <span className={`text-xs ${i === stepIndex ? "text-foreground font-medium" : "text-muted-foreground"}`}>{s.label}</span>
            {i < STEPS.length - 1 && <div className="flex-1 h-px bg-border ml-1" />}
          </div>
        ))}
      </div>

      <div className="bg-card border border-border rounded-xl p-8 min-h-[300px]">
        {currentStep.id === "format" && (
          <StepFormat
            selectedFormatId={draft.formatId}
            onSelect={(id: string) => setDraft((d) => ({ ...d, formatId: id }))}
          />
        )}

        {currentStep.id === "info" && (
          <StepInfo
            name={draft.name}
            description={draft.description}
            location={draft.location}
            startDate={draft.startDate}
            endDate={draft.endDate}
            onChange={updateInfoField}
          />
        )}

        {currentStep.id === "participants" && draft.formatId && (
          <StepParticipants
            format={getFormat(draft.formatId)!}
            playerNames={draft.playerNames}
            teamNames={draft.teamNames}
            onChangePlayer={updatePlayer}
            onChangeTeam={updateTeam}
          />
        )}

        {currentStep.id === "courts" && draft.formatId && (
          <StepCourts
            format={getFormat(draft.formatId)!}
            courtNames={draft.courtNames}
            onChangeCourt={updateCourt}
          />
        )}

        {currentStep.id === "review" && (
          <StepReview draft={draft} />
        )}

        {error && <div className="mt-4 p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-sm">{error}</div>}
      </div>

      <div className="flex justify-between items-center gap-3">
        <button type="button" onClick={goBack} disabled={stepIndex === 0} className="px-4 py-2 rounded-lg border border-border text-sm font-medium text-foreground disabled:opacity-40 disabled:cursor-not-allowed hover:bg-muted">Indietro</button>
        <div className="text-xs text-muted-foreground">Passo {stepIndex + 1} di {STEPS.length}</div>
        {stepIndex < STEPS.length - 1 ? (
          <button type="button" onClick={goNext} disabled={!canProceed} className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 shadow-neon">Avanti</button>
        ) : (
          <button type="button" onClick={handleCreate} disabled={submitting} className="px-4 py-2 rounded-lg bg-accent text-accent-foreground text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90">{submitting ? "Creazione..." : "Crea torneo"}</button>
        )}
      </div>
    </div>
  );
}