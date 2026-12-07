// app/result/[id]/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getTournament } from "@/lib/storage";
import { getFormat } from "@/lib/formats/registry";
import type { Tournament } from "@/lib/types";
import { Trophy, Users, MapPin } from "lucide-react";

export default function PublicResultsPage() {
  const params = useParams();
  const id = params.id as string;
  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (!id) return;
    
    // Aggiungiamo la funzione asincrona per caricare il torneo
    async function loadTournament() {
      const t = await getTournament(id);
      setTournament(t || null);
      setIsLoaded(true);
    }
    
    loadTournament();
  }, [id]);

  if (!isLoaded) return <div className="min-h-screen bg-background flex items-center justify-center text-muted-foreground">Caricamento...</div>;
  if (!tournament) return <div className="min-h-screen bg-background flex items-center justify-center text-destructive">Torneo non trovato.</div>;

  const format = getFormat(tournament.formatId);
  const getUnitName = (unitId: string) => {
    if (!unitId) return "Da definire";
    const p = tournament.players.find((x) => x.id === unitId);
    if (p) return p.name;
    const t = tournament.teams.find((x) => x.id === unitId);
    if (t) return t.name;
    return unitId;
  };

  return (
    <div className="min-h-screen bg-background text-foreground pb-12">
      {/* Header del torneo */}
      <div className="bg-gradient-to-b from-primary/20 to-background p-6 text-center border-b border-primary/20">
        <h1 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 via-yellow-400 to-yellow-200 uppercase tracking-widest mb-2">
          {tournament.name}
        </h1>
        <p className="text-sm text-primary font-semibold tracking-wider uppercase">{format?.label}</p>
        
        <div className="flex justify-center gap-4 text-xs text-muted-foreground mt-4">
          {tournament.location && <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {tournament.location}</span>}
          <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" /> {tournament.players.length || tournament.teams.length} partecipanti</span>
        </div>
      </div>

      <div className="max-w-3xl mx-auto p-4 space-y-6 mt-4">
        <div className="bg-card border border-border rounded-xl p-4 text-center">
          <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Stato del Torneo</p>
          <p className="font-semibold text-primary">
            {tournament.status === "draft" ? "In preparazione" : tournament.status === "active" ? "In corso" : "Concluso"}
          </p>
        </div>

        {/* Gironi e Classifiche */}
        {tournament.groups.map(group => {
          const standings = format?.computeStandings(group, tournament.config) || [];
          const rounds = Array.from(new Set(group.matches.map(m => m.round))).sort((a, b) => a - b);

          return (
            <div key={group.id} className="bg-card border border-border rounded-xl overflow-hidden shadow-sm">
              <div className="bg-secondary/40 px-4 py-2.5 border-b border-border">
                <h2 className="text-sm font-bold text-foreground uppercase tracking-wider">{group.name}</h2>
              </div>
              
              <div className="p-4 space-y-6">
                {/* Classifica */}
                <div>
                  <h3 className="text-[10px] font-bold text-muted-foreground uppercase mb-2 tracking-wider">Classifica</h3>
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="text-left text-muted-foreground border-b border-border">
                        <th className="pb-2 font-medium">Giocatore</th>
                        <th className="pb-2 text-center font-medium w-8">PT</th>
                        <th className="pb-2 text-center font-medium w-8">GF</th>
                        <th className="pb-2 text-center font-medium w-8">GS</th>
                        <th className="pb-2 text-center font-medium w-8">DR</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/30">
                      {standings.map((row, idx) => (
                        <tr key={row.unitId} className={idx < 2 ? "bg-primary/5" : ""}>
                          <td className="py-2 flex items-center gap-2">
                            <span className={`text-[10px] w-4 text-center font-bold ${idx < 2 ? "text-primary" : "text-muted-foreground"}`}>{idx + 1}.</span>
                            <span className={`font-medium truncate max-w-[120px] ${idx < 2 ? "text-primary" : "text-foreground"}`}>
                              {getUnitName(row.unitId)}
                            </span>
                          </td>
                          <td className={`py-2 text-center font-bold ${idx < 2 ? "text-primary" : "text-foreground"}`}>{row.points}</td>
                          <td className="py-2 text-center text-muted-foreground">{row.gamesFor}</td>
                          <td className="py-2 text-center text-muted-foreground">{row.gamesAgainst}</td>
                          <td className={`py-2 text-center font-medium ${row.gamesDiff > 0 ? "text-green-400" : row.gamesDiff < 0 ? "text-destructive" : "text-muted-foreground"}`}>
                            {row.gamesDiff > 0 ? "+" : ""}{row.gamesDiff}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Partite */}
                <div>
                  <h3 className="text-[10px] font-bold text-muted-foreground uppercase mb-2 tracking-wider">Risultati</h3>
                  <div className="space-y-3">
                    {rounds.map(round => {
                      const matches = group.matches.filter(m => m.round === round);
                      return (
                        <div key={round}>
                          <div className="text-[10px] font-bold text-muted-foreground uppercase bg-secondary/30 px-2 py-1 rounded-sm mb-2">
                            Gara {round}
                          </div>
                          <div className="space-y-1">
                            {matches.map(match => {
                              const nameA = match.sideA.map(id => getUnitName(id)).join(" / ");
                              const nameB = match.sideB.map(id => getUnitName(id)).join(" / ");
                              const scoreA = match.score?.gamesA;
                              const scoreB = match.score?.gamesB;
                              
                              return (
                                <div key={match.id} className="flex items-center gap-2 text-xs p-2 rounded bg-secondary/20">
                                  <div className="w-6 text-center text-[9px] font-bold text-muted-foreground border-r border-border/50 pr-1">
                                    {match.courtId ? match.courtId.replace("court-", "C") : "-"}
                                  </div>
                                  <div className={`flex-1 text-right truncate ${scoreA !== undefined && scoreA > (scoreB ?? 0) ? "font-bold text-primary" : "text-foreground"}`}>
                                    {nameA}
                                  </div>
                                  <div className="flex items-center gap-1 font-mono font-bold text-sm bg-background px-2 py-0.5 rounded border border-border">
                                    <span className={scoreA !== undefined && scoreA > (scoreB ?? 0) ? "text-primary" : "text-muted-foreground"}>{scoreA ?? "-"}</span>
                                    <span className="text-muted-foreground text-xs">-</span>
                                    <span className={scoreB !== undefined && scoreB > (scoreA ?? 0) ? "text-primary" : "text-muted-foreground"}>{scoreB ?? "-"}</span>
                                  </div>
                                  <div className={`flex-1 text-left truncate ${scoreB !== undefined && scoreB > (scoreA ?? 0) ? "font-bold text-primary" : "text-foreground"}`}>
                                    {nameB}
                                  </div>
                                </div>
                              );
                            })}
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
        
        <div className="text-center text-[10px] text-muted-foreground mt-8">
          <p>Risultati in tempo reale · Padel Tournament Manager</p>
        </div>
      </div>
    </div>
  );
}