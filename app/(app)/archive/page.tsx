// app/(app)/archive/page.tsx
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Header } from "@/components/layout/header";
import { listTournaments, deleteTournament, saveTournament } from "@/lib/storage";
import { restoreTournament } from "@/lib/tournament-engine";
import { getFormat } from "@/lib/formats/registry";
import type { Tournament } from "@/lib/types";
import { Trophy, Calendar, Users, RotateCcw, Trash2, Eye } from "lucide-react";

export default function ArchivePage() {
  const router = useRouter();
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    async function loadData() {
      const all = await listTournaments();
      setTournaments(all.filter(t => t.status === "completed"));
      setIsLoaded(true);
    }
    loadData();
  }, []);

  async function handleRestore(id: string, name: string) {
    const confirmed = window.confirm(`Vuoi ripristinare il torneo "${name}"? Tornerà nella lista dei tornei attivi.`);
    if (!confirmed) return;
    
    const all = await listTournaments();
    const t = all.find(x => x.id === id);
    if (t) {
      const updated = restoreTournament(t);
      await saveTournament(updated);
      const newAll = await listTournaments();
      setTournaments(newAll.filter(x => x.status === "completed"));
    }
  }

  async function handleDelete(id: string, name: string) {
    const confirmed = window.confirm(`Sei sicuro di voler eliminare definitivamente il torneo "${name}"? Questa azione è irreversibile.`);
    if (!confirmed) return;
    
    await deleteTournament(id);
    const all = await listTournaments();
    setTournaments(all.filter(x => x.status === "completed"));
  }

  return (
    <>
      <Header title="Archivio" subtitle="Storico dei tornei conclusi" />
      <main className="flex-1 p-8">
        <div className="max-w-5xl mx-auto space-y-6">
          
          {!isLoaded && <div className="text-center text-muted-foreground text-sm py-12">Caricamento archivio...</div>}

          {isLoaded && tournaments.length === 0 && (
            <div className="bg-card border border-dashed border-border rounded-xl p-12 text-center flex flex-col items-center justify-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center text-muted-foreground mb-2">
                <Trophy className="w-8 h-8" />
              </div>
              <h2 className="text-lg font-semibold text-foreground">Nessun torneo archiviato</h2>
              <p className="text-sm text-muted-foreground max-w-md">
                I tornei che concludi appariranno qui. Puoi consultarli, ripristinarli o eliminarli definitivamente.
              </p>
              <Link href="/tournaments" className="mt-2 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-secondary text-secondary-foreground text-sm font-medium hover:bg-muted transition-colors">
                Torna ai tornei attivi
              </Link>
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
                  <div key={t.id} className="bg-card border border-border rounded-xl p-5 flex flex-col justify-between group relative opacity-90 hover:opacity-100 transition-opacity">
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-2 pr-6">
                        <h3 className="text-base font-semibold text-foreground leading-tight">
                          {t.name}
                        </h3>
                        <span className="px-2 py-0.5 rounded text-[10px] font-medium uppercase tracking-wider bg-secondary text-muted-foreground border border-border flex-shrink-0">
                          Concluso
                        </span>
                      </div>
                      
                      <p className="text-xs text-muted-foreground mb-4">{formatLabel}</p>

                      <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground mb-4">
                        <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" />{dateStr}</span>
                        <span className="flex items-center gap-1.5"><Users className="w-3.5 h-3.5" />{unitCount} {unitLabel}</span>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-border mt-auto flex gap-2">
                      <button onClick={() => router.push(`/tournaments/${t.id}`)} className="flex-1 py-2 flex items-center justify-center gap-1.5 rounded-lg bg-secondary text-secondary-foreground text-xs font-semibold hover:bg-muted transition-colors">
                        <Eye className="w-3.5 h-3.5" /> Vedi
                      </button>
                      <button onClick={() => handleRestore(t.id, t.name)} className="flex-1 py-2 flex items-center justify-center gap-1.5 rounded-lg bg-primary/10 text-primary border border-primary/20 text-xs font-semibold hover:bg-primary/20 transition-colors">
                        <RotateCcw className="w-3.5 h-3.5" /> Ripristina
                      </button>
                      <button onClick={() => handleDelete(t.id, t.name)} className="p-2 rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors" title="Elimina definitivamente">
                        <Trash2 className="w-4 h-4" />
                      </button>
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