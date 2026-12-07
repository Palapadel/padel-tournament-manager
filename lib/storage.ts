// lib/storage.ts
import { supabase } from "./supabase";
import type { Tournament } from "./types";

// Genera un ID (usiamo crypto se disponibile)
export function generateId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

// Legge tutti i tornei dal database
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

// Legge un singolo torneo per ID
export async function getTournament(id: string): Promise<Tournament | undefined> {
  const { data, error } = await supabase
    .from("tournaments")
    .select("data")
    .eq("data->>id", id)
    .single();

  if (error) {
    console.error("Errore nel caricamento del torneo:", error);
    return undefined;
  }

  return data?.data as Tournament;
}

// Salva o aggiorna un torneo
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

// Aggiorna un torneo (alias di saveTournament)
export async function updateTournament(tournament: Tournament): Promise<void> {
  await saveTournament(tournament);
}

// Elimina un torneo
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