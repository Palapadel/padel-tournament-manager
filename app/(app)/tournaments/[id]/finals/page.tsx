// app/(app)/tournaments/[id]/finals/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Header } from "@/components/layout/header";
import { getTournament, saveTournament } from "@/lib/storage";
import { saveFinalResult, archiveTournament } from "@/lib/tournament-engine";
import { printFinalStages } from "@/lib/print";
import type { Tournament, FinalStage } from "@/lib/types";
import { ArrowLeft, Trophy, Crown, CheckCircle2, Edit2, Play, Award, CheckSquare, Printer, Lock } from "lucide-react";

export default function FinalsPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    
    async function loadTournament() {
      const t = await getTournament(id);
      setTournament(t || null);
      setIsLoaded(true);
    }
    
    loadTournament();
  }, [id]);

  async function handleSaveFinalResult(stageId: string, gamesA: number, gamesB: number) {
    if (!tournament) return;
    try {
      const updated = saveFinalResult(tournament, stageId, gamesA, gamesB);
      await saveTournament(updated);
      setTournament(updated);
    } catch (e) { setError(e instanceof Error ? e.message : "Errore."); }
  }

  async function handleArchive() {
    if (!tournament) return;
    const confirmed = window.confirm("Sei sicuro di voler concludere e archiviare questo torneo? Non sarà più visibile nella lista principale.");
    if (!confirmed) return;
    
    try {
      const updated = archiveTournament(tournament);
      await saveTournament(updated);
      router.push("/tournaments");
    } catch (e) { setError(e instanceof Error ? e.message : "Errore."); }
  }

  function handlePrint() {
    if (tournament) printFinalStages(tournament);
  }

  if (!isLoaded) return <div className="p-8 text-muted-foreground">Caricamento...</div>;
  if (!tournament) return <div className="p-8 text-destructive">Torneo non trovato.</div>;

  const finalStages = tournament.finalStages || [];
  const hasFinals = finalStages.length > 0;
  const isCompleted = tournament.status === "completed";

  const getUnitName = (unitId: string) => {
    if (!unitId) return "Da definire";
    const p = tournament.players.find((x) => x.id === unitId);
    if (p) return p.name;
    const t = tournament.teams.find((x) => x.id === unitId);
    if (t) return t.name;
    return unitId;
  };

  const finalGold = finalStages.find(s => s.id === "final-gold");
  const finalSilver = finalStages.find(s => s.id === "final-silver");
  const finalBronze = finalStages.find(s => s.id === "final-bronze");
  const isRodeoGold = !!(finalGold || finalSilver || finalBronze);

  const final12 = finalStages.find(s => s.id === "final-1-2");
  const final34 = finalStages.find(s => s.id === "final-3-4");
  const final56 = finalStages.find(s => s.id === "final-5-6");
  const minorFinals = [final34, final56].filter(Boolean) as FinalStage[];

  const championMatch = finalGold || final12;
  const championId = championMatch?.match?.score 
    ? (championMatch.match.score.gamesA > championMatch.match.score.gamesB ? championMatch.match.sideA[0] : championMatch.match.sideB[0])
    : null;

  const formatPairName = (side: string[]) => {
    if (side.length === 0) return "In attesa";
    return side.map(id => getUnitName(id)).join(" / ");
  };

  return (
    <>
      <Header title={tournament.name} subtitle="Tabellone Finale" />
      
      <main className="flex-1 min-h-[calc(100vh-64px)] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-background to-background p-4 md:p-8 flex flex-col">
        
        <div className="max-w-6xl w-full mx-auto flex-1 flex flex-col">
          <div className="mb-6 flex justify-between items-center">
            <Link href={`/tournaments/${tournament.id}`} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
              <ArrowLeft className="w-4 h-4" /> Torna ai Gironi
            </Link>
            <h1 className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 via-yellow-400 to-yellow-200 uppercase tracking-widest">
              {tournament.name}
            </h1>
            <div className="flex items-center gap-3">
              <button onClick={handlePrint} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border text-xs font-medium hover:bg-muted transition-colors">
                <Printer className="w-4 h-4" /> Stampa Finali
              </button>
              {!isCompleted && (
                <button onClick={handleArchive} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-green-600 text-white text-xs font-bold hover:bg-green-500 transition-colors shadow-[0_0_15px_rgba(22,163,74,0.4)]">
                  <CheckSquare className="w-4 h-4" /> Concludi Torneo
                </button>
              )}
              {isCompleted && (
                <span className="px-2 py-1 bg-secondary text-muted-foreground rounded text-xs font-bold uppercase flex items-center gap-1">
                  <Lock className="w-3 h-3" /> Concluso
                </span>
              )}
            </div>
          </div>

          {error && <div className="p-3 mb-4 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-sm">{error}</div>}

          {!hasFinals ? (
            <div className="flex-1 flex items-center justify-center text-center">
              <div>
                <Trophy className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-20" />
                <h2 className="text-xl font-semibold mb-2">Finali non ancora generate</h2>
                <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                  Le finali verranno create automaticamente quando tutti i risultati dei gironi saranno stati inseriti. Torna alla pagina dei gironi.
                </p>
                <Link href={`/tournaments/${tournament.id}`} className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary text-primary-foreground text-sm font-semibold shadow-neon">
                  <Play className="w-4 h-4" /> Vai ai Gironi
                </Link>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col justify-center gap-12 pb-12">
              
              {!isRodeoGold && (
                <div className="flex flex-col gap-12">
                  {final12 && (
                    <div className="flex flex-col items-center justify-center max-w-2xl mx-auto w-full animate-in fade-in zoom-in duration-500">
                      <div className="text-center text-lg font-black text-yellow-400 uppercase tracking-widest mb-4 flex items-center gap-3">
                        <Crown className="w-8 h-8" /> Finale 1°/2° Posto <Crown className="w-8 h-8" />
                      </div>
                      <div className="h-28 flex flex-col items-center justify-center mb-4">
                        {championId ? (
                          <>
                            <Trophy className="w-24 h-24 text-yellow-400 drop-shadow-[0_0_30px_rgba(250,204,21,0.7)] mx-auto mb-2" />
                            <div className="bg-gradient-to-r from-yellow-500/20 via-yellow-400/30 to-yellow-500/20 border border-yellow-400/50 px-8 py-2 rounded-full backdrop-blur-sm">
                              <span className="text-2xl font-black text-yellow-300 uppercase tracking-widest">Campione</span>
                            </div>
                          </>
                        ) : (
                          <Trophy className="w-20 h-20 text-primary/20" />
                        )}
                      </div>
                      <div className="w-full">
                        <BracketCard stage={final12} getUnitName={getUnitName} onSave={(a, b) => handleSaveFinalResult(final12.id, a, b)} isFinal formatPairName={formatPairName} disabled={isCompleted} />
                      </div>
                    </div>
                  )}

                  {minorFinals.length > 0 && (
                    <div className="w-full max-w-4xl mx-auto mt-8 pt-8 border-t border-border/50">
                      <div className="text-center text-sm font-bold text-muted-foreground uppercase tracking-widest mb-6 flex items-center justify-center gap-2">
                        <Award className="w-4 h-4" /> Finale di Consolazione
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {minorFinals.map(stage => (
                          <div key={stage.id} className="w-full">
                            <BracketCard stage={stage} getUnitName={getUnitName} onSave={(a, b) => handleSaveFinalResult(stage.id, a, b)} formatPairName={formatPairName} disabled={isCompleted} />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {isRodeoGold && (
                <div className="flex flex-col gap-12">
                  {finalGold && (
                    <div className="flex flex-col items-center justify-center max-w-2xl mx-auto w-full animate-in fade-in zoom-in duration-500">
                      <div className="text-center text-lg font-black text-yellow-400 uppercase tracking-widest mb-4 flex items-center gap-3">
                        <Crown className="w-8 h-8" /> Finale Gold <Crown className="w-8 h-8" />
                      </div>
                      <div className="h-28 flex flex-col items-center justify-center mb-4">
                        {championId ? (
                          <>
                            <Trophy className="w-24 h-24 text-yellow-400 drop-shadow-[0_0_30px_rgba(250,204,21,0.7)] mx-auto mb-2" />
                            <div className="bg-gradient-to-r from-yellow-500/20 via-yellow-400/30 to-yellow-500/20 border border-yellow-400/50 px-8 py-2 rounded-full backdrop-blur-sm">
                              <span className="text-2xl font-black text-yellow-300 uppercase tracking-widest">Campione</span>
                            </div>
                          </>
                        ) : (
                          <Trophy className="w-20 h-20 text-primary/20" />
                        )}
                      </div>
                      <div className="w-full">
                        <BracketCard stage={finalGold} getUnitName={getUnitName} onSave={(a, b) => handleSaveFinalResult(finalGold.id, a, b)} isFinal formatPairName={formatPairName} disabled={isCompleted} />
                      </div>
                    </div>
                  )}

                  <div className="w-full max-w-4xl mx-auto mt-4 pt-8 border-t border-border/50">
                    <div className="text-center text-sm font-bold text-muted-foreground uppercase tracking-widest mb-6 flex items-center justify-center gap-2">
                      <Award className="w-4 h-4" /> Finali di Consolazione
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      {finalSilver && (
                        <div className="w-full">
                          <BracketCard stage={finalSilver} getUnitName={getUnitName} onSave={(a, b) => handleSaveFinalResult(finalSilver.id, a, b)} formatPairName={formatPairName} disabled={isCompleted} />
                        </div>
                      )}
                      {finalBronze && (
                        <div className="w-full">
                          <BracketCard stage={finalBronze} getUnitName={getUnitName} onSave={(a, b) => handleSaveFinalResult(finalBronze.id, a, b)} formatPairName={formatPairName} disabled={isCompleted} />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

            </div>
          )}
        </div>
      </main>
    </>
  );
}

function BracketCard({ 
  stage, 
  getUnitName, 
  onSave, 
  isFinal = false,
  formatPairName,
  disabled = false
}: { 
  stage: FinalStage; 
  getUnitName: (id: string) => string; 
  onSave: (a: number, b: number) => void; 
  isFinal?: boolean;
  formatPairName?: (side: string[]) => string;
  disabled?: boolean;
}) {
  const match = stage.match;
  
  if (!match) {
    return (
      <div className="opacity-50 text-center py-5 border border-dashed border-primary/30 rounded-lg bg-background/40">
        <span className="text-xs font-bold text-primary uppercase block mb-1">{stage.label}</span>
        <span className="text-[10px] text-muted-foreground">In attesa</span>
      </div>
    );
  }

  const [scoreA, setScoreA] = useState<string>(match.score?.gamesA.toString() ?? "");
  const [scoreB, setScoreB] = useState<string>(match.score?.gamesB.toString() ?? "");
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    setScoreA(match.score?.gamesA.toString() ?? "");
    setScoreB(match.score?.gamesB.toString() ?? "");
  }, [match.score]);

  const handleSave = () => {
    const a = parseInt(scoreA);
    const b = parseInt(scoreB);
    if (!isNaN(a) && !isNaN(b) && !disabled) {
      onSave(a, b);
      setIsEditing(false);
    }
  };

  const aWins = match.score && match.score.gamesA > match.score.gamesB;
  const bWins = match.score && match.score.gamesB > match.score.gamesA;
  
  const nameA = formatPairName ? formatPairName(match.sideA) : (match.sideA.length > 0 ? getUnitName(match.sideA[0]) : "In attesa");
  const nameB = formatPairName ? formatPairName(match.sideB) : (match.sideB.length > 0 ? getUnitName(match.sideB[0]) : "In attesa");
  
  const hasPlayers = nameA !== "In attesa" && nameB !== "In attesa" && !nameA.includes("Da definire") && !nameB.includes("Da definire");

  const showInputs = (!match.score || isEditing) && hasPlayers && !disabled;

  return (
    <div className={`relative flex flex-col rounded-xl border shadow-lg transition-all duration-300 w-full ${
      isFinal 
        ? "border-yellow-500/60 bg-gradient-to-b from-[#2a1542] to-card shadow-[0_0_40px_rgba(250,204,21,0.2)] scale-105 z-30" 
        : "border-primary/30 bg-card"
    } ${disabled ? "opacity-90" : ""}`}>
      <div className={`px-4 py-2.5 flex justify-between items-center rounded-t-xl border-b ${isFinal ? "border-yellow-500/30 bg-yellow-500/10" : "border-primary/20 bg-primary/5"}`}>
        <span className={`text-xs font-bold uppercase tracking-wider ${isFinal ? "text-yellow-400" : "text-primary"}`}>{stage.label}</span>
        {match.courtId && <span className="text-[10px] text-muted-foreground">{match.courtId.replace("court-", "Campo ")}</span>}
      </div>

      <div className="p-4 flex flex-col gap-2">
        <div className={`flex items-center justify-between gap-3 p-2.5 rounded-lg transition-colors ${
          aWins && match.score ? "bg-yellow-500/15 border border-yellow-500/30" : "bg-secondary/40 border border-transparent"
        }`}>
          <span className={`text-sm truncate ${aWins && match.score ? "font-bold text-yellow-400 flex items-center gap-1.5" : "text-foreground"}`}>
            {aWins && match.score && <Crown className="w-4 h-4 text-yellow-400 drop-shadow-[0_0_5px_rgba(250,204,21,0.5)]" />} 
            {nameA}
          </span>
          {showInputs ? (
            <input type="number" value={scoreA} onChange={(e) => setScoreA(e.target.value)} className="w-8 h-8 text-center rounded bg-background border border-primary/30 text-foreground text-sm focus:ring-1 focus:ring-primary" placeholder="-" />
          ) : (
            <span className={`text-lg ${aWins ? "font-black text-yellow-400" : "font-medium text-muted-foreground"}`}>
              {match.score?.gamesA ?? "-"}
            </span>
          )}
        </div>

        <div className={`flex items-center justify-between gap-3 p-2.5 rounded-lg transition-colors ${
          bWins && match.score ? "bg-yellow-500/15 border border-yellow-500/30" : "bg-secondary/40 border border-transparent"
        }`}>
          <span className={`text-sm truncate ${bWins && match.score ? "font-bold text-yellow-400 flex items-center gap-1.5" : "text-foreground"}`}>
            {bWins && match.score && <Crown className="w-4 h-4 text-yellow-400 drop-shadow-[0_0_5px_rgba(250,204,21,0.5)]" />} 
            {nameB}
          </span>
          {showInputs ? (
            <input type="number" value={scoreB} onChange={(e) => setScoreB(e.target.value)} className="w-8 h-8 text-center rounded bg-background border border-primary/30 text-foreground text-sm focus:ring-1 focus:ring-primary" placeholder="-" />
          ) : (
            <span className={`text-lg ${bWins ? "font-black text-yellow-400" : "font-medium text-muted-foreground"}`}>
              {match.score?.gamesB ?? "-"}
            </span>
          )}
        </div>

        {showInputs ? (
          <button onClick={handleSave} className="mt-1 w-full py-2 bg-primary text-primary-foreground text-xs font-bold uppercase rounded-lg hover:opacity-90 flex items-center justify-center gap-1 shadow-neon">
            <CheckCircle2 className="w-4 h-4" /> Salva
          </button>
        ) : match.score && hasPlayers && !disabled && (
          <button onClick={() => setIsEditing(true)} className="mt-1 text-[10px] text-muted-foreground hover:text-primary flex items-center justify-center gap-1">
            <Edit2 className="w-3 h-3" /> Modifica Risultato
          </button>
        )}
      </div>
    </div>
  );
}