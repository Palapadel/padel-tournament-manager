// lib/storage.ts
import { supabase } from "./supabase";
import type { Tournament } from "./types";

export function generateId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export async function listTournaments(): Promise<Tournament[]> {
  const { data, error } = await supabase
    .from("tournaments")
    .select("data")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Errore nel caricamento dei tornei:", error);
    return [];
  }

  return (data || []).map((row) => row.data as Tournament);
}

// FUNZIONE CORRETTA: usa maybeSingle e cerca l'ID in modo più flessibile
export async function getTournament(id: string): Promise<Tournament | undefined> {
  // Prova prima con il confronto esatto sul JSON
  const { data, error } = await supabase
    .from("tournaments")
    .select("data")
    .eq("data->>id", id)
    .maybeSingle(); // Usa maybeSingle per evitare errori se non trova nulla

  if (error) {
    console.error("Errore nel caricamento del torneo:", error);
    return undefined;
  }

  // Se ha trovato il torneo, restituiscilo
  if (data?.data) {
    return data.data as Tournament;
  }

  // Se non ha trovato nulla, prova a cercare per la colonna 'id' (uuid)
  // Questo copre il caso in cui l'ID nel database sia un UUID e non una stringa
  const { data: dataById, error: errorById } = await supabase
    .from("tournaments")
    .select("data")
    .eq("id", id)
    .maybeSingle();

  if (errorById) {
    console.error("Errore nel caricamento del torneo (per ID):", errorById);
    return undefined;
  }

  return (dataById?.data as Tournament) || undefined;
}

export async function saveTournament(tournament: Tournament): Promise<void> {
  const { error } = await supabase
    .from("tournaments")
    .upsert(
      { 
        id: tournament.id, 
        data: tournament,
        created_at: tournament.createdAt 
      },
      { onConflict: "id" }
    );

  if (error) {
    console.error("Errore nel salvataggio del torneo:", error);
    throw new Error("Impossibile salvare il torneo: " + error.message);
  }
}

export async function updateTournament(tournament: Tournament): Promise<void> {
  await saveTournament(tournament);
}

export async function deleteTournament(id: string): Promise<boolean> {
  const { error } = await supabase
    .from("tournaments")
    .delete()
    .eq("data->>id", id);

  if (error) {
    console.error("Errore nell'eliminazione del torneo:", error);
    return false;
  }
  return true;
}