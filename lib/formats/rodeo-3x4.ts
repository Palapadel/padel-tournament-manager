// lib/formats/rodeo-3x4.ts
import type {
  FormatDefinition,
  FinalStage,
  Group,
  Match,
  StandingRow,
  TournamentConfig,
} from "@/lib/types";
import { computeSortedStandings, sortStandings } from "./helpers/scoring";

const FORMAT_ID = "rodeo-3x4";
const GROUP_COUNT = 3;
const PLAYERS_PER_GROUP = 4; // 4 giocatori per girone!
const TOTAL_PLAYERS = GROUP_COUNT * PLAYERS_PER_GROUP; // 12
const COURT_COUNT = 3;

export const rodeo3x4: FormatDefinition = {
  id: FORMAT_ID,
  label: "Rodeo 3 gironi da 4",
  description:
    "12 giocatori singoli, 3 gironi da 4, coppie rotanti. Finale Gold, Silver e Bronze.",
  category: "rodeo",
  playerMode: "individual",

  requirements: {
    courtCount: COURT_COUNT,
    groupCount: GROUP_COUNT,
    unitsPerGroup: PLAYERS_PER_GROUP,
    totalUnits: TOTAL_PLAYERS,
  },

  defaults: {
    scoring: {
      winByThreeOrMore: 3,
      winByLessThanThree: 2,
      draw: 1,
      loss: 0,
    },
    tiebreakOrder: ["headToHead", "gamesDiff", "lessGamesAgainst"],
    matchDurationMinutes: 20,
    finalSetTo: 6,
    goldenPoint: true,
    tieBreakTo: 7,
  },

  buildGroups(unitIds: string[]): Group[] {
    if (unitIds.length !== TOTAL_PLAYERS) {
      throw new Error(`Il formato ${FORMAT_ID} richiede esattamente ${TOTAL_PLAYERS} giocatori.`);
    }
    const groups: Group[] = Array.from({ length: GROUP_COUNT }, (_, i) => {
      const letter = String.fromCharCode(65 + i);
      return { id: `group-${letter}`, name: `Girone ${letter}`, unitIds: [], matches: [] };
    });

    let idx = 0;
    let direction = 1;
    for (let round = 0; round < PLAYERS_PER_GROUP; round++) {
      for (let g = 0; g < GROUP_COUNT; g++) {
        const target = direction === 1 ? g : GROUP_COUNT - 1 - g;
        groups[target].unitIds.push(unitIds[idx]);
        idx++;
      }
      direction *= -1;
    }
    return groups;
  },

  buildGroupMatches(group: Group, config: TournamentConfig): Match[] {
    const matches: Match[] = [];
    const a = group.unitIds;

    // Con 4 giocatori, non c'è riposo. Sono 3 turni.
    // Schema esatto dell'Excel: 1-2 vs 3-4, 1-3 vs 2-4, 1-4 vs 2-3
    const manualSchedule = [
      { round: 1, sideA: [a[0], a[1]], sideB: [a[2], a[3]] },
      { round: 2, sideA: [a[0], a[2]], sideB: [a[1], a[3]] },
      { round: 3, sideA: [a[0], a[3]], sideB: [a[1], a[2]] },
    ];

    for (const m of manualSchedule) {
      matches.push({
        id: `match-${group.id}-${m.round}`,
        groupId: group.id,
        stageId: null,
        round: m.round,
        courtId: config.courts[0].id,
        unitType: "player",
        sideA: m.sideA,
        sideB: m.sideB,
      });
    }
    return matches;
  },

  computeStandings(group: Group, config: TournamentConfig): StandingRow[] {
    return computeSortedStandings(group, config.scoring, config.tiebreakOrder);
  },

  buildFinalStages(standings: Map<string, StandingRow[]>, config: TournamentConfig): FinalStage[] {
    const gA = standings.get("group-A") || [];
    const gB = standings.get("group-B") || [];
    const gC = standings.get("group-C") || [];

    const firsts = [gA[0], gB[0], gC[0]].filter(Boolean);
    const seconds = [gA[1], gB[1], gC[1]].filter(Boolean);
    const thirds = [gA[2], gB[2], gC[2]].filter(Boolean);
    const fourths = [gA[3], gB[3], gC[3]].filter(Boolean);

    const sortedFirsts = sortStandings(firsts, config.tiebreakOrder);
    const sortedSeconds = sortStandings(seconds, config.tiebreakOrder);
    const sortedThirds = sortStandings(thirds, config.tiebreakOrder);
    const sortedFourths = sortStandings(fourths, config.tiebreakOrder);

    if (sortedFirsts.length < 3 || sortedSeconds.length < 2 || sortedThirds.length < 3 || sortedFourths.length < 3) {
      return [];
    }

    const courtId = (i: number) => config.courts[i % config.courts.length]?.id ?? `court-${i + 1}`;
    const stages: FinalStage[] = [];

    // --- FINALE GOLD ---
    // 1°A + 1°B vs 1°C + Miglior 2°
    const gold: FinalStage = {
      id: "final-gold",
      label: "Finale Gold",
      courtId: courtId(0),
      pairing: { kind: "rank", fromRank: 1, toRank: 4 },
      setRule: "set-to-6",
    };
    gold.match = {
      id: "final-gold-match", groupId: null, stageId: "final-gold", round: 1,
      courtId: courtId(0), unitType: "player",
      sideA: [sortedFirsts[0].unitId, sortedFirsts[1].unitId],
      sideB: [sortedFirsts[2].unitId, sortedSeconds[0].unitId],
    };
    stages.push(gold);

    // --- FINALE SILVER (3°/4° posto) ---
    const silver: FinalStage = {
      id: "final-silver",
      label: "Finale Silver (3°/4° posto)",
      courtId: courtId(1),
      pairing: { kind: "rank", fromRank: 1, toRank: 4 },
      setRule: "set-to-6",
    };
    silver.match = {
      id: "final-silver-match", groupId: null, stageId: "final-silver", round: 1,
      courtId: courtId(1), unitType: "player",
      sideA: [sortedSeconds[1].unitId, sortedThirds[0].unitId],
      sideB: [sortedSeconds[2].unitId, sortedThirds[1].unitId],
    };
    stages.push(silver);

    // --- FINALE BRONZE (5°/6° posto) ---
    const bronze: FinalStage = {
      id: "final-bronze",
      label: "Finale Bronze (5°/6° posto)",
      courtId: courtId(2),
      pairing: { kind: "rank", fromRank: 1, toRank: 4 },
      setRule: "set-to-6",
    };
    bronze.match = {
      id: "final-bronze-match", groupId: null, stageId: "final-bronze", round: 1,
      courtId: courtId(2), unitType: "player",
      sideA: [sortedThirds[2].unitId, sortedFourths[0].unitId],
      sideB: [sortedFourths[1].unitId, sortedFourths[2].unitId],
    };
    stages.push(bronze);

    return stages;
  },
};