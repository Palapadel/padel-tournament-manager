// lib/formats/helpers/roundRobin.ts
//
// Genera il calendario di un girone "all'italiana" per le coppie fisse:
// ogni coppia gioca contro tutte le altre del girone, una volta sola.
//
// Esempio con 4 coppie (A, B, C, D):
//   Turno 1: A vs B, C vs D
//   Turno 2: A vs C, B vs D
//   Turno 3: A vs D, B vs C
//
// Se il numero di coppie è dispari, in ogni turno una coppia riposa.
// (Nei nostri formati iniziali non succede, ma lo gestiamo lo stesso.)

/* ------------------------------------------------------------------ */
/* TIPI DI SUPPORTO                                                   */
/* ------------------------------------------------------------------ */

/**
 * Una singola partita del calendario, ancora senza id né campo.
 * - sideA, sideB: gli id delle due coppie che si sfidano
 * - restingUnitId: id della coppia che riposa in quel turno (opzionale)
 */
export interface RoundRobinMatch {
  sideA: string;
  sideB: string;
  restingUnitId?: string;
}

/**
 * Un turno del calendario: numero del turno + partite + eventuale riposo.
 */
export interface RoundRobinRound {
  round: number;
  matches: Array<{ sideA: string; sideB: string }>;
  restingUnitId?: string;
}

/* ------------------------------------------------------------------ */
/* GENERAZIONE DEL CALENDARIO                                         */
/* ------------------------------------------------------------------ */

/**
 * Genera il calendario di un girone all'italiana.
 *
 * @param unitIds - gli id delle coppie del girone (es. ["A","B","C","D"])
 * @returns un array di turni; ogni turno contiene le partite e chi riposa
 *
 * Algoritmo: "circle method".
 *   - Se il numero di coppie è dispari, aggiungiamo una coppia fittizia
 *     ("__BYE__") che rappresenta il riposo.
 *   - Fissiamo la prima coppia e facciamo ruotare le altre in senso orario.
 *   - A ogni turno, accoppiamo la prima con l'ultima, la seconda con la
 *     penultima, ecc.
 *   - Le partite che coinvolgono "__BYE__" vengono saltate e la coppia
 *     avversaria è quella che riposa.
 */
export function generateRoundRobinRounds(
  unitIds: string[]
): RoundRobinRound[] {
  const n = unitIds.length;

  if (n < 2) {
    throw new Error(
      "Servono almeno 2 partecipanti per generare un calendario."
    );
  }

  // Se dispari, aggiungiamo un "fantasma" per il riposo
  const isOdd = n % 2 === 1;
  const slots: string[] = isOdd ? [...unitIds, "__BYE__"] : [...unitIds];
  const total = slots.length;
  const rounds: RoundRobinRound[] = [];

  // Circle method: total - 1 turni
  for (let r = 0; r < total - 1; r++) {
    const matches: Array<{ sideA: string; sideB: string }> = [];
    let restingUnitId: string | undefined;

    // Accoppia la prima con l'ultima, la seconda con la penultima, ecc.
    for (let i = 0; i < total / 2; i++) {
      const a = slots[i];
      const b = slots[total - 1 - i];

      if (a === "__BYE__") {
        restingUnitId = b;
        continue;
      }
      if (b === "__BYE__") {
        restingUnitId = a;
        continue;
      }

      matches.push({ sideA: a, sideB: b });
    }

    rounds.push({
      round: r + 1,
      matches,
      restingUnitId,
    });

    // Ruota: tieni fermo il primo, sposta l'ultimo in seconda posizione
    // e fai scorrere gli altri di un posto.
    const fixed = slots[0];
    const rest = slots.slice(1);
    rest.unshift(rest.pop()!);
    slots.length = 0;
    slots.push(fixed, ...rest);
  }

  return rounds;
}