// app/(app)/tournaments/[id]/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Header } from "@/components/layout/header";
import { getTournament, saveTournament } from "@/lib/storage";
import { getFormat } from "@/lib/formats/registry";
import { generateGroupSchedule, generateFinals, saveMatchResult } from "@/lib/tournament-engine";
import { printGroupSchedule } from "@/lib/print";
import type { Tournament, Match } from "@/lib/types";
import { ArrowLeft, Users, MapPin, CheckCircle2, Play, Flag, Printer, Trophy, QrCode, X, Lock } from "lucide-react";

export default function TournamentDetailPage() {
  const params = useParams();
  const id = params.id as string;

  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showQr, setShowQr] = useState(false);

  useEffect(() => {
    if (!id) return;
    async function loadTournament() {
      const t = await getTournament(id);
      setTournament(t || null);
      setIsLoaded(true);
    }
    loadTournament();
  }, [id]);

  async function handleGenerateGroups() {
    if (!tournament) return;
    try {
      const updated = generateGroupSchedule(tournament);
      await saveTournament(updated);
      setTournament(updated);
    } catch (e) { setError(e instanceof Error ? e.message : "Errore."); }
  }

  async function handleGenerateFinals() {
    if (!tournament) return;
    try {
      const updated = generateFinals(tournament);
      await saveTournament(updated);
      setTournament(updated);
    } catch (e) { setError(e instanceof Error ? e.message : "Errore."); }
  }

  async function handleSaveGroupResult(groupId: string, matchId: string, gamesA: number, gamesB: number) {
    if (!tournament) return;
    try {
      const updated = saveMatchResult(tournament, groupId, matchId, gamesA, gamesB);
      await saveTournament(updated);
      setTournament(updated);
    } catch (e) { setError(e instanceof Error ? e.message : "Errore."); }
  }

  function handlePrint() {
    if (tournament) printGroupSchedule(tournament);
  }

  if (!isLoaded) return <div className="p-8 text-muted-foreground">Caricamento...</div>;
  if (!tournament) return <div className="p-8 text-destructive">Torneo non trovato.</div>;

  const finalStages = tournament.finalStages || [];
  const format = getFormat(tournament.formatId);
  const hasFinals = finalStages.length > 0;
  const isCompleted = tournament.status === "completed";
  const isTuttiVsTutti = tournament.formatId === "rodeo-8-tutti";

  const getUnitName = (unitId: string) => {
    if (!unitId) return "Da definire";
    const p = tournament.players.find((x) => x.id === unitId);
    if (p) return p.name;
    const t = tournament.teams.find((x) => x.id === unitId);
    if (t) return t.name;
    return unitId;
  };

  const isTeams = tournament.teams.length > 0;
  const unitLabel = isTeams ? "coppie" : "giocatori";

  // URL DINAMICO PER IL QR CODE
  const publicUrl = typeof window !== "undefined" 
    ? `${window.location.origin}/result/${tournament.id}` 
    : "";

  return (
    <>
      <Header title={tournament.name} subtitle="Cabina di Regia" />
      
      <main className="flex-1 p-4 md:p-6 h-[calc(100vh-64px)] flex flex-col overflow-hidden bg-background relative">
        
        {showQr && (
          <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-card border border-border rounded-xl p-8 max-w-sm w-full text-center relative animate-in zoom-in duration-200">
              <button onClick={() => setShowQr(false)} className="absolute top-4 right-4 text-muted-foreground hover:text-foreground">
                <X className="w-6 h-6" />
              </button>
              <h3 className="text-xl font-bold text-foreground mb-2">Inquadra il QR</h3>
              <p className="text-sm text-muted-foreground mb-6">I giocatori possono scansionarlo per vedere i risultati in tempo reale.</p>
              
              <div className="bg-white p-4 rounded-xl inline-block mb-6">
                <img 
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(publicUrl)}`} 
                  alt="QR Code Torneo" 
                  className="w-[250px] h-[250px]"
                />
              </div>
              
              <p className="text-xs text-muted-foreground break-all">{publicUrl}</p>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between mb-4 flex-shrink-0">
          <div className="flex items-center gap-4">
            <Link href="/tournaments" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
              <ArrowLeft className="w-4 h-4" /> Torna alla lista
            </Link>
            <div className="h-4 w-px bg-border"></div>
            <span className="text-sm font-medium flex items-center gap-1.5"><MapPin className="w-4 h-4 text-primary" /> {tournament.location || "Sede non specificata"}</span>
            <span className="text-sm font-medium flex items-center gap-1.5"><Users className="w-4 h-4 text-primary" /> {isTeams ? tournament.teams.length : tournament.players.length} {unitLabel}</span>
            {isCompleted && <span className="px-2 py-1 bg-secondary text-muted-foreground rounded text-xs font-bold uppercase flex items-center gap-1"><Lock className="w-3 h-3" /> Concluso</span>}
          </div>
          
          <div className="flex items-center gap-3">
            <button onClick={() => setShowQr(true)} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border text-sm font-medium hover:bg-muted transition-colors">
              <QrCode className="w-4 h-4" /> QR Code
            </button>

            {!isTuttiVsTutti && tournament.status !== "draft" && !hasFinals && (
              <button onClick={handleGenerateFinals} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-accent-foreground text-xs font-semibold shadow-neon">
                <Flag className="w-3.5 h-3.5" /> Genera Finali
              </button>
            )}
            {!isTuttiVsTutti && hasFinals && (
              <Link href={`/tournaments/${tournament.id}/finals`} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-yellow-500 text-black text-xs font-bold shadow-[0_0_15px_rgba(250,204,21,0.4)] hover:bg-yellow-400 transition-colors">
                <Trophy className="w-4 h-4" /> Vai al Tabellone
              </Link>
            )}
            {isTuttiVsTutti && (
              <Link href={`/tournaments/${tournament.id}/podium`} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-yellow-500 text-black text-xs font-bold shadow-[0_0_15px_rgba(250,204,21,0.4)] hover:bg-yellow-400 transition-colors">
                <Trophy className="w-4 h-4" /> Vedi il Podio
              </Link>
            )}

            <button onClick={handlePrint} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border text-sm font-medium hover:bg-muted transition-colors">
              <Printer className="w-4 h-4" /> Stampa
            </button>
          </div>
        </div>

        {error && <div className="p-3 mb-4 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-sm">{error}</div>}

        {tournament.status === "draft" ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="bg-card border border-border rounded-xl p-8 text-center max-w-md">
              <h3 className="text-xl font-semibold mb-2">Calendario non generato</h3>
              <p className="text-sm text-muted-foreground mb-6">Genera i gironi per iniziare a giocare.</p>
              <button onClick={handleGenerateGroups} className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary text-primary-foreground text-sm font-semibold shadow-neon">
                <Play className="w-4 h-4" /> Genera Calendario Gironi
              </button>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex gap-6 min-h-0">
            <div className="flex-1 flex flex-col min-w-0 gap-4 overflow-y-auto pr-2">
              {tournament.groups.map(group => {
                const standings = format?.computeStandings(group, tournament.config) || [];
                const rounds = Array.from(new Set(group.matches.map(m => m.round))).sort((a, b) => a - b);

                return (
                  <div key={group.id} className="bg-card border border-border rounded-xl flex flex-col shadow-sm">
                    <div className="bg-secondary/40 px-4 py-2.5 border-b border-border flex items-center justify-between">
                      <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">{group.name}</h3>
                    </div>
                    
                    <div className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-6">
                      <div className="lg:col-span-5">
                        <h4 className="text-[11px] font-bold text-muted-foreground uppercase mb-2 tracking-wider">Classifica</h4>
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="text-left text-xs text-muted-foreground border-b border-border">
                              <th className="pb-2 font-medium">Coppia</th>
                              <th className="pb-2 text-center font-medium w-8" title="Punti">PT</th>
                              <th className="pb-2 text-center font-medium w-8" title="Game Fatti">GF</th>
                              <th className="pb-2 text-center font-medium w-8" title="Game Subiti">GS</th>
                              <th className="pb-2 text-center font-medium w-8" title="Differenza Game">DR</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border/30">
                            {standings.map((row, idx) => {
                              const isQualifying = idx < 2;
                              return (
                                <tr key={row.unitId} className={isQualifying ? "bg-primary/5" : ""}>
                                  <td className="py-2 flex items-center gap-2">
                                    <span className={`text-xs w-4 text-center font-bold ${isQualifying ? "text-primary" : "text-muted-foreground"}`}>{idx + 1}.</span>
                                    <span className={`font-medium truncate max-w-[140px] ${isQualifying ? "text-primary" : "text-foreground"}`} title={getUnitName(row.unitId)}>
                                      {getUnitName(row.unitId)}
                                    </span>
                                    {isQualifying && <span className="text-[9px] text-primary/70 ml-auto bg-primary/10 px-1.5 py-0.5 rounded">Q</span>}
                                  </td>
                                  <td className={`py-2 text-center font-bold ${isQualifying ? "text-primary" : "text-foreground"}`}>{row.points}</td>
                                  <td className="py-2 text-center text-muted-foreground">{row.gamesFor}</td>
                                  <td className="py-2 text-center text-muted-foreground">{row.gamesAgainst}</td>
                                  <td className={`py-2 text-center font-medium ${row.gamesDiff > 0 ? "text-green-400" : row.gamesDiff < 0 ? "text-destructive" : "text-muted-foreground"}`}>
                                    {row.gamesDiff > 0 ? "+" : ""}{row.gamesDiff}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>

                      <div className="lg:col-span-7">
                        <h4 className="text-[11px] font-bold text-muted-foreground uppercase mb-2 tracking-wider">Programma Gare</h4>
                        <div className="space-y-3">
                          {rounds.map(round => {
                            const matches = group.matches.filter(m => m.round === round);
                            return (
                              <div key={round} className="flex flex-col gap-1">
                                <div className="text-[10px] font-bold text-muted-foreground uppercase bg-secondary/30 px-2 py-1 rounded-sm">
                                  Gara {round}
                                </div>
                                <div className="grid grid-cols-1 xl:grid-cols-2 gap-2">
                                  {matches.map(match => (
                                    <MatchRow 
                                      key={match.id} 
                                      match={match} 
                                      getUnitName={getUnitName} 
                                      onSave={(a, b) => handleSaveGroupResult(group.id, match.id, a, b)} 
                                      disabled={isCompleted}
                                    />
                                  ))}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </>
  );
}

function MatchRow({ match, getUnitName, onSave, disabled }: { match: Match; getUnitName: (id: string) => string; onSave: (a: number, b: number) => void; disabled?: boolean; }) {
  const [scoreA, setScoreA] = useState<string>(match.score?.gamesA.toString() ?? "");
  const [scoreB, setScoreB] = useState<string>(match.score?.gamesB.toString() ?? "");

  useEffect(() => {
    setScoreA(match.score?.gamesA.toString() ?? "");
    setScoreB(match.score?.gamesB.toString() ?? "");
  }, [match.score]);

  const handleSave = () => {
    const a = parseInt(scoreA);
    const b = parseInt(scoreB);
    if (!isNaN(a) && !isNaN(b) && !disabled) onSave(a, b);
  };

  const isSaved = match.score !== undefined;

  return (
    <div className={`flex items-center gap-2 p-2 rounded-lg border text-sm ${isSaved ? "bg-primary/5 border-primary/20" : "bg-background border-border"} ${disabled ? "opacity-75" : ""}`}>
      <div className="w-10 flex-shrink-0 flex flex-col items-center justify-center text-[9px] font-bold text-muted-foreground uppercase leading-tight border-r border-border/50 pr-2">
        {match.courtId ? match.courtId.replace("court-", "C") : "-"}
      </div>
      <div className="flex-1 font-medium text-right truncate text-foreground" title={match.sideA.map(id => getUnitName(id)).join(" / ")}>
        {match.sideA.map(id => getUnitName(id)).join(" / ")}
      </div>
      <div className="flex items-center gap-1 flex-shrink-0">
        <input 
          type="number" 
          value={scoreA} 
          onChange={(e) => setScoreA(e.target.value)} 
          disabled={disabled}
          className="w-8 h-8 text-center rounded bg-secondary border border-border text-foreground text-sm focus:ring-1 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed" 
          placeholder="-" 
        />
        <span className="text-muted-foreground text-xs">-</span>
        <input 
          type="number" 
          value={scoreB} 
          onChange={(e) => setScoreB(e.target.value)} 
          disabled={disabled}
          className="w-8 h-8 text-center rounded bg-secondary border border-border text-foreground text-sm focus:ring-1 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed" 
          placeholder="-" 
        />
      </div>
      <div className="flex-1 font-medium text-left truncate text-foreground" title={match.sideB.map(id => getUnitName(id)).join(" / ")}>
        {match.sideB.map(id => getUnitName(id)).join(" / ")}
      </div>
      <button 
        onClick={handleSave} 
        disabled={disabled}
        className={`p-1.5 rounded-md flex-shrink-0 ${isSaved ? "text-green-400 hover:bg-green-400/10" : "text-muted-foreground hover:text-primary hover:bg-primary/10"} disabled:opacity-30 disabled:cursor-not-allowed`} 
        title="Salva"
      >
        <CheckCircle2 className="w-4 h-4" />
      </button>
    </div>
  );
}