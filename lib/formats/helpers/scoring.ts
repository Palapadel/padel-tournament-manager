// lib/formats/helpers/scoring.ts
import type {
  Group,
  Match,
  ScoringRules,
  StandingRow,
  TiebreakCriterion,
} from "@/lib/types";

export function pointsForScore(
  gamesA: number,
  gamesB: number,
  rules: ScoringRules
): { pointsA: number; pointsB: number } {
  const diff = gamesA - gamesB;

  if (diff === 0) {
    return { pointsA: rules.draw, pointsB: rules.draw };
  }

  const winnerPoints =
    Math.abs(diff) >= 3 ? rules.winByThreeOrMore : rules.winByLessThanThree;

  return diff > 0
    ? { pointsA: winnerPoints, pointsB: rules.loss }
    : { pointsA: rules.loss, pointsB: winnerPoints };
}

export function computeStandings(
  group: Group,
  rules: ScoringRules
): StandingRow[] {
  const rows = new Map<string, StandingRow>();
  for (const unitId of group.unitIds) {
    rows.set(unitId, {
      unitId,
      points: 0,
      gamesFor: 0,
      gamesAgainst: 0,
      gamesDiff: 0,
      matchesPlayed: 0,
      matchesWon: 0,
      matchesDrawn: 0,
      matchesLost: 0,
    });
  }

  for (const match of group.matches) {
    if (!match.score) continue;

    const { gamesA, gamesB } = match.score;
    const { pointsA, pointsB } = pointsForScore(gamesA, gamesB, rules);

    for (const unitId of match.sideA) {
      const row = rows.get(unitId);
      if (!row) continue;
      row.gamesFor += gamesA;
      row.gamesAgainst += gamesB;
      row.points += pointsA;
      row.matchesPlayed += 1;
      if (gamesA > gamesB) row.matchesWon += 1;
      else if (gamesA === gamesB) row.matchesDrawn += 1;
      else row.matchesLost += 1;
    }

    for (const unitId of match.sideB) {
      const row = rows.get(unitId);
      if (!row) continue;
      row.gamesFor += gamesB;
      row.gamesAgainst += gamesA;
      row.points += pointsB;
      row.matchesPlayed += 1;
      if (gamesB > gamesA) row.matchesWon += 1;
      else if (gamesA === gamesB) row.matchesDrawn += 1;
      else row.matchesLost += 1;
    }
  }

  for (const row of rows.values()) {
    row.gamesDiff = row.gamesFor - row.gamesAgainst;
  }

  return [...rows.values()];
}

export function sortStandings(
  rows: StandingRow[],
  criteria: TiebreakCriterion[]
): StandingRow[] {
  const copy = [...rows];

  copy.sort((a, b) => {
    if (a.points !== b.points) return b.points - a.points;

    for (const criterion of criteria) {
      switch (criterion) {
        case "gamesDiff": {
          if (a.gamesDiff !== b.gamesDiff) return b.gamesDiff - a.gamesDiff;
          break;
        }
        case "lessGamesAgainst": {
          if (a.gamesAgainst !== b.gamesAgainst)
            return a.gamesAgainst - b.gamesAgainst;
          break;
        }
        case "gamesFor": {
          if (a.gamesFor !== b.gamesFor) return b.gamesFor - a.gamesFor;
          break;
        }
        case "headToHead":
        case "coinFlip":
        case "extraSet":
          break;
      }
    }

    return 0;
  });

  return copy;
}

export function computeSortedStandings(
  group: Group,
  rules: ScoringRules,
  criteria: TiebreakCriterion[]
): StandingRow[] {
  const rows = computeStandings(group, rules);
  return sortStandings(rows, criteria);
}