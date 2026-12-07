// app/(app)/tournaments/[id]/podium/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Header } from "@/components/layout/header";
import { getTournament, saveTournament } from "@/lib/storage";
import { archiveTournament } from "@/lib/tournament-engine";
import { printPodium } from "@/lib/print";
import { getFormat } from "@/lib/formats/registry";
import type { Tournament } from "@/lib/types";
import { ArrowLeft, Trophy, Medal, Star, Printer, CheckSquare } from "lucide-react";

export default function PodiumPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (!id) return;
    
    async function loadTournament() {
      const t = await getTournament(id);
      setTournament(t || null);
      setIsLoaded(true);
    }
    
    loadTournament();
  }, [id]);

  async function handleArchive() {
    if (!tournament) return;
    const confirmed = window.confirm("Sei sicuro di voler concludere e archiviare questo torneo? Non sarà più visibile nella lista principale.");
    if (!confirmed) return;
    
    try {
      const updated = archiveTournament(tournament);
      await saveTournament(updated);
      router.push("/tournaments");
    } catch (e) { 
      alert("Errore durante l'archiviazione."); 
    }
  }

  if (!isLoaded) return <div className="p-8 text-muted-foreground">Caricamento...</div>;
  if (!tournament) return <div className="p-8 text-destructive">Torneo non trovato.</div>;

  const format = getFormat(tournament.formatId);
  // Controllo di sicurezza: se il gruppo non esiste, evitiamo il crash
  const group = tournament.groups && tournament.groups.length > 0 ? tournament.groups[0] : null;
  const standings = format && group ? format.computeStandings(group, tournament.config) : [];

  const first = standings[0];
  const second = standings[1];
  const third = standings[2];

  const getUnitName = (unitId: string) => {
    const p = tournament.players.find((x) => x.id === unitId);
    if (p) return p.name;
    const t = tournament.teams.find((x) => x.id === unitId);
    if (t) return t.name;
    return unitId;
  };

  return (
    <>
      <Header title={tournament.name} subtitle="Podio Finale" />
      <main className="flex-1 min-h-[calc(100vh-64px)] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-yellow-900/20 via-background to-background p-4 md:p-8 flex flex-col items-center justify-center relative">
        
        <div className="absolute top-6 right-6 flex items-center gap-3">
          <button 
            onClick={() => printPodium(tournament)} 
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border text-sm font-medium hover:bg-muted transition-colors bg-background/50 backdrop-blur-sm"
          >
            <Printer className="w-4 h-4" /> Stampa Podio
          </button>
          
          {tournament.status !== "completed" && (
            <button 
              onClick={handleArchive} 
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-green-600 text-white text-sm font-bold hover:bg-green-500 transition-colors shadow-[0_0_15px_rgba(22,163,74,0.4)]"
            >
              <CheckSquare className="w-4 h-4" /> Termina Torneo
            </button>
          )}
        </div>

        <div className="w-full max-w-4xl flex flex-col items-center">
          
          <Link href={`/tournaments/${tournament.id}`} className="self-start mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
            <ArrowLeft className="w-4 h-4" /> Torna alla Cabina di Regia
          </Link>

          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 via-yellow-400 to-yellow-200 uppercase tracking-widest drop-shadow-[0_0_20px_rgba(250,204,21,0.4)] flex items-center justify-center gap-4">
              <Trophy className="w-12 h-12 text-yellow-400" />
              Podio Finale
              <Trophy className="w-12 h-12 text-yellow-400" />
            </h1>
            <p className="text-lg text-primary tracking-widest uppercase mt-2 font-semibold">{tournament.name}</p>
          </div>

          <div className="flex items-end justify-center gap-2 md:gap-6 w-full max-w-3xl mt-12">
            {second && (
              <div className="flex flex-col items-center w-1/3">
                <div className="text-lg font-bold text-foreground mb-2 text-center truncate w-full px-2" title={getUnitName(second.unitId)}>
                  {getUnitName(second.unitId)}
                </div>
                <div className="w-full bg-gradient-to-t from-gray-400/20 to-gray-300/40 border border-gray-400/50 rounded-t-lg h-40 md:h-56 flex flex-col items-center justify-start pt-4 shadow-[0_-10px_30px_rgba(156,163,175,0.2)]">
                  <Medal className="w-10 h-10 text-gray-300 mb-2" />
                  <span className="text-3xl font-black text-gray-300">2°</span>
                  <span className="text-xs text-muted-foreground mt-2">{second.points} PT</span>
                </div>
              </div>
            )}

            {first && (
              <div className="flex flex-col items-center w-1/3 z-10">
                <div className="text-xl md:text-2xl font-black text-yellow-400 mb-2 text-center truncate w-full px-2 drop-shadow-[0_0_10px_rgba(250,204,21,0.5)]" title={getUnitName(first.unitId)}>
                  {getUnitName(first.unitId)}
                </div>
                <div className="w-full bg-gradient-to-t from-yellow-500/20 to-yellow-400/40 border-2 border-yellow-400 rounded-t-xl h-56 md:h-72 flex flex-col items-center justify-start pt-6 shadow-[0_-10px_50px_rgba(250,204,21,0.3)] relative">
                  <Star className="absolute -top-6 w-12 h-12 text-yellow-400 fill-yellow-400 drop-shadow-[0_0_15px_rgba(250,204,21,0.8)]" />
                  <Trophy className="w-16 h-16 text-yellow-400 mb-2 drop-shadow-[0_0_15px_rgba(250,204,21,0.8)]" />
                  <span className="text-5xl font-black text-yellow-400 drop-shadow-md">1°</span>
                  <span className="text-sm font-bold text-yellow-300 mt-2">{first.points} PT</span>
                </div>
              </div>
            )}

            {third && (
              <div className="flex flex-col items-center w-1/3">
                <div className="text-lg font-bold text-foreground mb-2 text-center truncate w-full px-2" title={getUnitName(third.unitId)}>
                  {getUnitName(third.unitId)}
                </div>
                <div className="w-full bg-gradient-to-t from-orange-700/20 to-orange-600/40 border border-orange-500/50 rounded-t-lg h-32 md:h-48 flex flex-col items-center justify-start pt-4 shadow-[0_-10px_30px_rgba(194,65,12,0.2)]">
                  <Medal className="w-8 h-8 text-orange-400 mb-2" />
                  <span className="text-2xl font-black text-orange-400">3°</span>
                  <span className="text-xs text-muted-foreground mt-2">{third.points} PT</span>
                </div>
              </div>
            )}
          </div>

          <div className="mt-16 text-center text-sm text-muted-foreground">
            <p className="italic">"Il talento vince le partite, il gioco di squadra vince i tornei."</p>
          </div>

        </div>
      </main>
    </>
  );
}