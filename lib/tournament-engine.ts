// lib/tournament-engine.ts
import type { Tournament, Group, Match } from "./types";
import { getFormat } from "./formats/registry";

export function generateGroupSchedule(tournament: Tournament): Tournament {
  if (tournament.status !== "draft") throw new Error("Il calendario può essere generato solo per i tornei in bozza.");
  
  const format = getFormat(tournament.formatId);
  if (!format) throw new Error(`Formato non trovato: ${tournament.formatId}`);

  const unitIds = format.playerMode === "teams" ? tournament.teams.map((t) => t.id) : tournament.players.map((p) => p.id);
  const groups = format.buildGroups(unitIds);
  const unitsPerGroup = format.requirements.unitsPerGroup;
  for (let i = 0; i < groups.length; i++) {
    groups[i].unitIds = unitIds.slice(i * unitsPerGroup, (i + 1) * unitsPerGroup);
  }

  if (format.id === "fixed-2x4") {
    // Logica specifica per coppie fisse (2 gironi, 3 campi)
    const gA = groups.find(g => g.id === "group-A")!;
    const gB = groups.find(g => g.id === "group-B")!;
    const courts = tournament.config.courts;
    const a = gA.unitIds; const b = gB.unitIds;

    const manualSchedule = [
      { groupId: "group-A", round: 1, court: courts[0], sideA: [a[0]], sideB: [a[1]] },
      { groupId: "group-A", round: 1, court: courts[1], sideA: [a[2]], sideB: [a[3]] },
      { groupId: "group-B", round: 1, court: courts[2], sideA: [b[0]], sideB: [b[1]] },
      { groupId: "group-B", round: 2, court: courts[0], sideA: [b[1]], sideB: [b[3]] },
      { groupId: "group-A", round: 2, court: courts[1], sideA: [a[0]], sideB: [a[2]] },
      { groupId: "group-B", round: 2, court: courts[2], sideA: [b[0]], sideB: [b[2]] },
      { groupId: "group-A", round: 3, court: courts[0], sideA: [a[3]], sideB: [a[1]] },
      { groupId: "group-B", round: 3, court: courts[1], sideA: [b[1]], sideB: [b[2]] },
      { groupId: "group-B", round: 3, court: courts[2], sideA: [b[3]], sideB: [b[0]] },
      { groupId: "group-B", round: 4, court: courts[0], sideA: [b[3]], sideB: [b[2]] },
      { groupId: "group-A", round: 4, court: courts[1], sideA: [a[0]], sideB: [a[3]] },
      { groupId: "group-A", round: 4, court: courts[2], sideA: [a[1]], sideB: [a[2]] },
    ];

    for (const m of manualSchedule) {
      const targetGroup = groups.find(g => g.id === m.groupId)!;
      targetGroup.matches.push({
        id: `match-${m.groupId}-${targetGroup.matches.length + 1}`,
        groupId: m.groupId, stageId: null, round: m.round, courtId: m.court.id,
        unitType: "team", sideA: m.sideA, sideB: m.sideB,
      });
    }
  } else if (format.id === "rodeo-8-tutti") {
    // Logica specifica per Tutti vs Tutti (1 girone, 2 campi, partite in parallelo)
    const group = groups[0];
    group.matches = format.buildGroupMatches(group, tournament.config);
    const matchesByRound = new Map<number, Match[]>();
    for (const m of group.matches) {
      if (!matchesByRound.has(m.round)) matchesByRound.set(m.round, []);
      matchesByRound.get(m.round)!.push(m);
    }
    for (const [_, roundMatches] of matchesByRound) {
      roundMatches.forEach((m, idx) => {
        const court = tournament.config.courts[idx % tournament.config.courts.length];
        m.courtId = court.id;
      });
    }
  } else {
    // Logica per i Rodeo con gironi multipli (3x5, 3x4, 2x4)
    // Assegniamo un campo fisso per ogni girone: A->Campo 1, B->Campo 2, C->Campo 3
    for (const group of groups) {
      group.matches = format.buildGroupMatches(group, tournament.config);
      
      let courtIndex = 0;
      if (group.id === "group-B") courtIndex = 1;
      if (group.id === "group-C") courtIndex = 2;
      
      courtIndex = courtIndex % tournament.config.courts.length;
      const courtId = tournament.config.courts[courtIndex].id;

      group.matches.forEach((m) => {
        m.courtId = courtId;
      });
    }
  }

  return { ...tournament, groups, finalStages: [], status: "active", updatedAt: new Date().toISOString() };
}

export function generateFinals(tournament: Tournament): Tournament {
  const format = getFormat(tournament.formatId);
  if (!format) throw new Error(`Formato non trovato: ${tournament.formatId}`);
  const standings = new Map<string, any>();
  for (const group of tournament.groups) {
    standings.set(group.id, format.computeStandings(group, tournament.config));
  }
  const finalStages = format.buildFinalStages(standings, tournament.config);
  return { ...tournament, finalStages, updatedAt: new Date().toISOString() };
}

export function saveMatchResult(tournament: Tournament, groupId: string, matchId: string, gamesA: number, gamesB: number): Tournament {
  const groups = tournament.groups.map((g) => {
    if (g.id !== groupId) return g;
    return { ...g, matches: g.matches.map((m) => m.id === matchId ? { ...m, score: { gamesA, gamesB } } : m) };
  });
  return { ...tournament, groups, updatedAt: new Date().toISOString() };
}

export function saveFinalResult(tournament: Tournament, stageId: string, gamesA: number, gamesB: number): Tournament {
  let newFinalStages = [...tournament.finalStages];
  const stageIndex = newFinalStages.findIndex(s => s.id === stageId);
  if (stageIndex === -1 || !newFinalStages[stageIndex].match) return tournament;

  const currentStage = newFinalStages[stageIndex];
  const match = currentStage.match!;
  const score = { gamesA, gamesB };
  newFinalStages[stageIndex] = { ...currentStage, match: { ...match, score } };

  const isWinnerA = gamesA > gamesB;
  const isDraw = gamesA === gamesB;
  
  if (!isDraw && (tournament.formatId === "fixed-2x4" || tournament.formatId === "rodeo-2x4")) {
    const winnerId = isWinnerA ? match.sideA[0] : match.sideB[0];
    const loserId = isWinnerA ? match.sideB[0] : match.sideA[0];

    if (stageId === "semi-1" || stageId === "semi-2") {
      const final12Index = newFinalStages.findIndex(s => s.id === "final-1-2");
      const final34Index = newFinalStages.findIndex(s => s.id === "final-3-4");
      
      if (final12Index !== -1 && final34Index !== -1) {
        const isSemi1 = stageId === "semi-1";
        const final12 = newFinalStages[final12Index];
        if (!final12.match) final12.match = { id: "final-1-2-match", groupId: null, stageId: "final-1-2", round: 1, courtId: "court-1", unitType: "team", sideA: [], sideB: [] };
        if (isSemi1) final12.match.sideA = [winnerId]; else final12.match.sideB = [winnerId];

        const final34 = newFinalStages[final34Index];
        if (!final34.match) final34.match = { id: "final-3-4-match", groupId: null, stageId: "final-3-4", round: 1, courtId: "court-2", unitType: "team", sideA: [], sideB: [] };
        if (isSemi1) final34.match.sideA = [loserId]; else final34.match.sideB = [loserId];
      }
    }
  }
  return { ...tournament, finalStages: newFinalStages, updatedAt: new Date().toISOString() };
}

export function archiveTournament(tournament: Tournament): Tournament {
  return { ...tournament, status: "completed", updatedAt: new Date().toISOString() };
}

export function restoreTournament(tournament: Tournament): Tournament {
  return { ...tournament, status: "active", updatedAt: new Date().toISOString() };
}