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

// FUNZIONE ROBUSTA: cerca l'ID sia nel JSON che nella colonna UUID
export async function getTournament(id: string): Promise<Tournament | undefined> {
  // 1. Prova con il confronto esatto sul JSON
  const { data, error } = await supabase
    .from("tournaments")
    .select("data")
    .eq("data->>id", id)
    .maybeSingle();

  if (!error && data?.data) {
    return data.data as Tournament;
  }

  // 2. Se non ha trovato nulla, prova con la colonna 'id' (uuid)
  const { data: dataById, error: errorById } = await supabase
    .from("tournaments")
    .select("data")
    .eq("id", id)
    .maybeSingle();

  if (!errorById && dataById?.data) {
    return dataById.data as Tournament;
  }

  return undefined;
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