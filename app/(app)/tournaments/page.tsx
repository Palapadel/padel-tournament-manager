// app/(app)/tournaments/page.tsx
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Header } from "@/components/layout/header";
import { listTournaments } from "@/lib/storage";
import { getFormat } from "@/lib/formats/registry";
import type { Tournament } from "@/lib/types";
import { Plus, Trophy, Calendar, MapPin, Users } from "lucide-react";

export default function TournamentsPage() {
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    async function loadData() {
      const all = await listTournaments();
      // Mostriamo solo i tornei NON conclusi
      setTournaments(all.filter(t => t.status !== "completed"));
      setIsLoaded(true);
    }
    loadData();
  }, []);

  return (
    <>
      <Header title="Tornei" subtitle="Gestisci i tuoi tornei" />
      <main className="flex-1 p-8">
        <div className="max-w-5xl mx-auto space-y-6">
          
          <div className="flex justify-end">
            <Link
              href="/tournaments/new"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 shadow-neon transition-opacity"
            >
              <Plus className="w-4 h-4" />
              Nuovo Torneo
            </Link>
          </div>

          {!isLoaded && <div className="text-center text-muted-foreground text-sm py-12">Caricamento tornei...</div>}

          {isLoaded && tournaments.length === 0 && (
            <div className="bg-card border border-dashed border-border rounded-xl p-12 text-center flex flex-col items-center justify-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center text-muted-foreground mb-2">
                <Trophy className="w-8 h-8" />
              </div>
              <h2 className="text-lg font-semibold text-foreground">
                Nessun torneo attivo
              </h2>
              <p className="text-sm text-muted-foreground max-w-md">
                Non hai tornei da gestire al momento. Creane uno nuovo o guarda l'archivio dei tornei conclusi.
              </p>
              <div className="flex gap-3 mt-2">
                <Link href="/tournaments/new" className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-secondary text-secondary-foreground text-sm font-medium hover:bg-muted transition-colors">
                  Crea un torneo
                </Link>
                <Link href="/archive" className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border text-secondary-foreground text-sm font-medium hover:bg-muted transition-colors">
                  Vai all'Archivio
                </Link>
              </div>
            </div>
          )}

          {isLoaded && tournaments.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {tournaments.map((t) => {
                const format = getFormat(t.formatId);
                const formatLabel = format ? format.label : "Formato sconosciuto";
                const unitCount = t.players.length > 0 ? t.players.length : t.teams.length;
                const unitLabel = t.players.length > 0 ? "giocatori" : "coppie";
                
                const dateObj = new Date(t.createdAt);
                const dateStr = dateObj.toLocaleDateString("it-IT", { day: "2-digit", month: "short", year: "numeric" });

                return (
                  <div key={t.id} className="bg-card border border-border rounded-xl p-5 hover:border-primary/50 transition-colors flex flex-col justify-between group relative">
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-2 pr-6">
                        <h3 className="text-base font-semibold text-foreground leading-tight group-hover:text-primary transition-colors">
                          {t.name}
                        </h3>
                        <span className="px-2 py-0.5 rounded text-[10px] font-medium uppercase tracking-wider bg-secondary text-secondary-foreground border border-border flex-shrink-0">
                          {t.status === "draft" ? "Bozza" : "In corso"}
                        </span>
                      </div>
                      
                      <p className="text-xs text-muted-foreground mb-4">{formatLabel}</p>

                      <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground mb-4">
                        {t.location && <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" />{t.location}</span>}
                        <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" />{dateStr}</span>
                        <span className="flex items-center gap-1.5"><Users className="w-3.5 h-3.5" />{unitCount} {unitLabel}</span>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-border mt-auto">
                      <Link href={`/tournaments/${t.id}`} className="block w-full py-2 text-center rounded-lg bg-secondary text-secondary-foreground text-xs font-semibold hover:bg-primary hover:text-primary-foreground transition-colors">
                        Gestisci Torneo
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </>
  );
}