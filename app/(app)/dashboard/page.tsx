// app/(app)/dashboard/page.tsx
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Header } from "@/components/layout/header";
import { listTournaments } from "@/lib/storage";
import { Trophy, Plus, Activity } from "lucide-react";

export default function DashboardPage() {
  const [count, setCount] = useState(0);
  const [activeCount, setActiveCount] = useState(0);

  useEffect(() => {
    // Funzione asincrona per caricare i dati da Supabase
    async function loadData() {
      const list = await listTournaments();
      setCount(list.length);
      setActiveCount(list.filter(t => t.status === "active").length);
    }
    loadData();
  }, []);

  return (
    <>
      <Header title="Dashboard" subtitle="Panoramica dei tuoi tornei" />
      <main className="flex-1 p-8">
        <div className="max-w-5xl mx-auto space-y-6">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Statistica: Totale Tornei */}
            <div className="bg-card border border-border rounded-xl p-6 flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-primary/20 text-primary flex items-center justify-center">
                <Trophy className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground font-medium">Tornei Totali</p>
                <p className="text-2xl font-bold text-foreground">{count}</p>
              </div>
            </div>

            {/* Statistica: Tornei in corso */}
            <div className="bg-card border border-border rounded-xl p-6 flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-accent/20 text-accent flex items-center justify-center">
                <Activity className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground font-medium">Tornei in Corso</p>
                <p className="text-2xl font-bold text-foreground">{activeCount}</p>
              </div>
            </div>
          </div>

          {/* Pulsante rapido */}
          <div className="bg-card border border-dashed border-border rounded-xl p-8 text-center">
            <h2 className="text-lg font-semibold text-foreground mb-2">Pronto a scendere in campo?</h2>
            <p className="text-sm text-muted-foreground mb-4">
              Crea un nuovo torneo e inizia a gestire le partite.
            </p>
            <Link
              href="/tournaments/new"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 shadow-neon transition-opacity"
            >
              <Plus className="w-4 h-4" />
              Crea Nuovo Torneo
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}