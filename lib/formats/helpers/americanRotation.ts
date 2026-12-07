// lib/formats/helpers/americanRotation.ts
//
// Genera il calendario di un girone "a coppie rotanti" per il rodeo:
// i giocatori sono singoli, le coppie cambiano a ogni partita, e ognuno
// gioca con tutti gli altri del girone come compagno esattamente una volta.
//
// Esempio con 4 giocatori (1, 2, 3, 4): 3 turni
//   Turno 1: 1+2 vs 3+4
//   Turno 2: 1+3 vs 2+4
//   Turno 3: 1+4 vs 2+3
//
// Esempio con 5 giocatori (1, 2, 3, 4, 5): 5 turni, ognuno riposa una volta
//   Turno 1: 1+2 vs 3+4  (riposa 5)
//   Turno 2: 1+3 vs 2+5  (riposa 4)
//   Turno 3: 1+4 vs 2+... ecc.
//
// L'algoritmo è lo stesso del "round robin" (circle method), ma qui le
// coppie NON sono fisse: le formiamo noi accoppiando i giocatori.

/* ------------------------------------------------------------------ */
/* TIPI DI SUPPORTO                                                   */
/* ------------------------------------------------------------------ */

/**
 * Un turno del calendario a coppie rotanti.
 * - round: numero del turno (1, 2, 3...)
 * - matches: le partite del turno, ognuna con 2 coppie di giocatori
 * - restingPlayerId: il giocatore che riposa in quel turno (se dispari)
 */
export interface AmericanRound {
  round: number;
  matches: Array<{
    teamA: [string, string];
    teamB: [string, string];
  }>;
  restingPlayerId?: string;
}

/* ------------------------------------------------------------------ */
/* GENERAZIONE DEL CALENDARIO                                         */
/* ------------------------------------------------------------------ */

/**
 * Genera il calendario a coppie rotanti per un girone di rodeo.
 *
 * @param playerIds - gli id dei giocatori del girone (es. ["1","2","3","4","5"])
 * @returns un array di turni; ogni turno contiene le partite e chi riposa
 *
 * Algoritmo: "circle method".
 *   - Se il numero di giocatori è dispari, aggiungiamo un "fantasma"
 *     ("__BYE__") che rappresenta il riposo.
 *   - Fissiamo il primo giocatore e facciamo ruotare gli altri.
 *   - A ogni turno, accoppiamo a due a due i giocatori in posizione
 *     (primo+ultimo, secondo+penultimo, ecc.): quelle sono le coppie.
 *   - Le coppie vengono poi accoppiate tra loro in partite: la prima
 *     coppia contro la seconda, la terza contro la quarta, ecc.
 *   - Se una coppia contiene "__BYE__", la saltiamo: l'altro giocatore
 *     della coppia è quello che riposa.
 */
export function generateAmericanRounds(
  playerIds: string[]
): AmericanRound[] {
  const n = playerIds.length;

  if (n < 4) {
    throw new Error(
      "Servono almeno 4 giocatori per generare un calendario a coppie rotanti."
    );
  }

  // Se dispari, aggiungiamo un "fantasma" per il riposo
  const isOdd = n % 2 === 1;
  const slots: string[] = isOdd ? [...playerIds, "__BYE__"] : [...playerIds];
  const total = slots.length;
  const rounds: AmericanRound[] = [];

  // Circle method: total - 1 turni
  for (let r = 0; r < total - 1; r++) {
    // 1) Forma le coppie accoppiando primo+ultimo, secondo+penultimo, ecc.
    const pairs: Array<[string, string]> = [];
    let restingPlayerId: string | undefined;

    for (let i = 0; i < total / 2; i++) {
      const a = slots[i];
      const b = slots[total - 1 - i];

      // Se una delle due è il fantasma, l'altra riposa
      if (a === "__BYE__") {
        restingPlayerId = b;
        continue;
      }
      if (b === "__BYE__") {
        restingPlayerId = a;
        continue;
      }

      pairs.push([a, b]);
    }

    // 2) Le coppie così formate vengono accoppiate in partite:
    //    la prima coppia contro la seconda, la terza contro la quarta, ecc.
    const matches: Array<{
      teamA: [string, string];
      teamB: [string, string];
    }> = [];

    for (let i = 0; i < pairs.length; i += 2) {
      const teamA = pairs[i];
      const teamB = pairs[i + 1];
      if (!teamA || !teamB) break;
      matches.push({ teamA, teamB });
    }

    rounds.push({
      round: r + 1,
      matches,
      restingPlayerId,
    });

    // 3) Ruota: tieni fermo il primo, sposta l'ultimo in seconda posizione
    //    e fai scorrere gli altri di un posto.
    const fixed = slots[0];
    const rest = slots.slice(1);
    rest.unshift(rest.pop()!);
    slots.length = 0;
    slots.push(fixed, ...rest);
  }

  return rounds;
}