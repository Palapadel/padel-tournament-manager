// lib/print.ts
import type { Tournament, StandingRow } from "./types";
import { getFormat } from "./formats/registry";

// Funzione che genera l'URL pubblico per il QR code
function getPublicUrl(tournament: Tournament) {
  return typeof window !== "undefined" 
    ? `${window.location.origin}/result/${tournament.id}` 
    : `https://padel-tournament-manager.vercel.app/result/${tournament.id}`;
}

export function printGroupSchedule(tournament: Tournament) {
  const publicUrl = getPublicUrl(tournament);

  let printContent = `
    <html><head><title>Calendario - ${tournament.name}</title>
    <style>
      body { font-family: sans-serif; padding: 20px; color: black; }
      h1 { text-align: center; font-size: 24px; margin-bottom: 5px; text-transform: uppercase; }
      h2 { font-size: 18px; border-bottom: 2px solid black; padding-bottom: 5px; margin-top: 20px; margin-bottom: 10px; }
      table { width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 11px; }
      th, td { border: 1px solid black; padding: 6px; text-align: left; }
      th { background-color: #f0f0f0; font-weight: bold; }
      .center { text-align: center; }
      .bold { font-weight: bold; }
      
      .header-container { display: flex; align-items: center; justify-content: space-between; border-bottom: 2px solid black; padding-bottom: 15px; margin-bottom: 20px; }
      .header-text { flex: 1; padding-right: 20px; }
      .qr-container { display: flex; flex-direction: column; align-items: center; text-align: center; }
      .qr-image { width: 100px; height: 100px; }
      .qr-text { font-size: 10px; font-weight: bold; margin-top: 5px; max-width: 120px; }

      @media print { body { padding: 0; } }
    </style>
    </head><body>
    
    <div class="header-container">
      <div class="header-text">
        <h1 style="text-align: left; margin-bottom: 5px;">${tournament.name} - Calendario Gare</h1>
        <p style="font-size: 12px; margin: 0;">Sede: ${tournament.location || "-"} | Partecipanti: ${tournament.players.length || tournament.teams.length}</p>
      </div>
      <div class="qr-container">
        <img src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(publicUrl)}" alt="QR Code" class="qr-image" />
        <div class="qr-text">Inquadra per aggiornamenti in tempo reale!</div>
      </div>
    </div>
  `;

  tournament.groups.forEach(group => {
    printContent += `<h2>${group.name}</h2>`;
    printContent += `<table><thead><tr><th width="10%">Gara</th><th width="15%">Campo</th><th width="35%">Coppia 1 / Giocatori</th><th width="35%">Coppia 2 / Giocatori</th></tr></thead><tbody>`;
    
    const rounds = Array.from(new Set(group.matches.map(m => m.round))).sort((a, b) => a - b);
    
    rounds.forEach(round => {
      const matches = group.matches.filter(m => m.round === round);
      matches.forEach((m, idx) => {
        const nameA = m.sideA.map((id: string) => {
          const p = tournament.players.find(x => x.id === id);
          const t = tournament.teams.find(x => x.id === id);
          return p ? p.name : (t ? t.name : id);
        }).join(" / ");
        
        const nameB = m.sideB.map((id: string) => {
          const p = tournament.players.find(x => x.id === id);
          const t = tournament.teams.find(x => x.id === id);
          return p ? p.name : (t ? t.name : id);
        }).join(" / ");

        printContent += `<tr>
          <td class="center">${idx === 0 ? round : ""}</td>
          <td class="center">${m.courtId ? m.courtId.replace("court-", "Campo ") : "-"}</td>
          <td class="bold">${nameA}</td>
          <td class="bold">${nameB}</td>
        </tr>`;
      });
    });
    printContent += `</tbody></table>`;
  });

  printContent += `</body></html>`;

  const printWindow = window.open('', '_blank');
  if (printWindow) {
    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => printWindow.print(), 500);
  }
}

export function printFinalStages(tournament: Tournament) {
  const format = getFormat(tournament.formatId);
  if (!format) return;

  let printContent = `
    <html><head><title>Finali - ${tournament.name}</title>
    <style>
      body { font-family: sans-serif; padding: 20px; color: black; }
      h1 { text-align: center; font-size: 24px; margin-bottom: 5px; text-transform: uppercase; }
      h2 { font-size: 18px; border-bottom: 2px solid black; padding-bottom: 5px; margin-top: 20px; margin-bottom: 10px; }
      table { width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 11px; }
      th, td { border: 1px solid black; padding: 6px; text-align: left; }
      th { background-color: #f0f0f0; font-weight: bold; }
      .center { text-align: center; }
      .bold { font-weight: bold; }
      .flex { display: flex; gap: 20px; justify-content: space-between; }
      .col { flex: 1; }
      @media print { body { padding: 0; } }
    </style>
    </head><body>
    <h1>${tournament.name} - Classifiche e Fasi Finali</h1>
  `;

  printContent += `<h2>Classifiche dei Gironi</h2>`;
  printContent += `<div class="flex">`;
  
  tournament.groups.forEach(group => {
    const standings = format.computeStandings(group, tournament.config);
    printContent += `<div class="col">`;
    printContent += `<h3 style="font-size: 14px; margin-bottom: 5px; text-align: center;">${group.name}</h3>`;
    printContent += `<table><thead><tr><th width="15%">Pos</th><th width="45%">Nome</th><th width="10%">PT</th><th width="15%">GF</th><th width="15%">GS</th></tr></thead><tbody>`;
    
    standings.forEach((row, idx) => {
      const p = tournament.players.find(x => x.id === row.unitId);
      const t = tournament.teams.find(x => x.id === row.unitId);
      const name = p ? p.name : (t ? t.name : row.unitId);
      printContent += `<tr>
        <td class="center">${idx + 1}°</td>
        <td class="bold">${name}</td>
        <td class="center bold">${row.points}</td>
        <td class="center">${row.gamesFor}</td>
        <td class="center">${row.gamesAgainst}</td>
      </tr>`;
    });
    printContent += `</tbody></table></div>`;
  });
  printContent += `</div>`;

  printContent += `<h2 style="margin-top: 30px;">Fasi Finali</h2>`;
  
  const stageGroups = [
    { title: "Finale Gold", stage: tournament.finalStages.find(s => s.id === "final-gold" || s.id === "final-1-2") },
    { title: "Finale Silver", stage: tournament.finalStages.find(s => s.id === "final-silver" || s.id === "final-3-4") },
    { title: "Finale Bronze", stage: tournament.finalStages.find(s => s.id === "final-bronze" || s.id === "final-5-6") },
    { title: "Finale 7°/8° Posto", stage: tournament.finalStages.find(s => s.id === "final-7-8") },
  ].filter(g => g.stage && g.stage.match);

  stageGroups.forEach(({ title, stage }) => {
    const match = stage!.match!;
    
    const nameA = match.sideA.map((id: string) => {
      const p = tournament.players.find(x => x.id === id);
      const t = tournament.teams.find(x => x.id === id);
      return p ? p.name : (t ? t.name : id);
    }).join(" / ");
    
    const nameB = match.sideB.map((id: string) => {
      const p = tournament.players.find(x => x.id === id);
      const t = tournament.teams.find(x => x.id === id);
      return p ? p.name : (t ? t.name : id);
    }).join(" / ");

    printContent += `
      <div style="border: 2px solid black; padding: 10px; margin-bottom: 15px;">
        <h3 style="margin: 0 0 10px 0; font-size: 14px; text-transform: uppercase;">${title} (${match.courtId ? match.courtId.replace("court-", "Campo ") : "Campo da definire"})</h3>
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <div style="flex: 1; text-align: right; font-weight: bold; font-size: 14px;">${nameA}</div>
          <div style="padding: 0 20px; font-weight: bold;">VS</div>
          <div style="flex: 1; text-align: left; font-weight: bold; font-size: 14px;">${nameB}</div>
        </div>
        <div style="display: flex; justify-content: center; gap: 20px; margin-top: 10px;">
          <div style="border: 1px solid black; width: 30px; height: 30px; text-align: center; line-height: 30px; font-size: 18px;">&nbsp;</div>
          <div style="border: 1px solid black; width: 30px; height: 30px; text-align: center; line-height: 30px; font-size: 18px;">&nbsp;</div>
        </div>
      </div>
    `;
  });

  printContent += `</body></html>`;

  const printWindow = window.open('', '_blank');
  if (printWindow) {
    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => printWindow.print(), 500);
  }
}

export function printPodium(tournament: Tournament) {
  const format = getFormat(tournament.formatId);
  if (!format) return;

  const standings = format.computeStandings(tournament.groups[0], tournament.config);
  const first = standings[0];
  const second = standings[1];
  const third = standings[2];

  const getUnitName = (unitId: string) => {
    const p = tournament.players.find((x) => x.id === unitId);
    if (p) return p.name;
    const t = tournament.teams.find((x) => x.id === unitId);
    if (t) return t.name;
    return unitId;
  };

  let printContent = `
    <html><head><title>Podio - ${tournament.name}</title>
    <style>
      body { font-family: sans-serif; padding: 20px; color: black; }
      h1 { text-align: center; font-size: 28px; margin-bottom: 5px; text-transform: uppercase; }
      .subtitle { text-align: center; font-size: 16px; margin-bottom: 30px; }
      
      .podium-container { display: flex; align-items: flex-end; justify-content: center; gap: 10px; height: 250px; margin-bottom: 40px; }
      .podium-step { display: flex; flex-direction: column; align-items: center; justify-content: flex-end; border: 2px solid black; padding: 10px; text-align: center; }
      .podium-step h2 { margin: 0 0 5px 0; font-size: 16px; }
      .podium-step .points { font-size: 14px; font-weight: bold; }
      .step-1 { width: 200px; height: 200px; background-color: #fdf6b2; }
      .step-2 { width: 160px; height: 150px; background-color: #e5e7eb; }
      .step-3 { width: 140px; height: 120px; background-color: #ffedd5; }
      .step-num { font-size: 40px; font-weight: bold; margin-top: 10px; }
      
      h3 { font-size: 20px; border-bottom: 2px solid black; padding-bottom: 5px; margin-bottom: 10px; margin-top: 40px; }
      table { width: 100%; border-collapse: collapse; font-size: 12px; }
      th, td { border: 1px solid black; padding: 8px; text-align: left; }
      th { background-color: #f0f0f0; font-weight: bold; }
      .center { text-align: center; }
      .bold { font-weight: bold; }
      @media print { body { padding: 0; } }
    </style>
    </head><body>
    
    <h1>${tournament.name}</h1>
    <div class="subtitle">Podio Finale e Classifica Generale</div>

    <div class="podium-container">
      ${second ? `
        <div class="podium-step step-2">
          <h2>${getUnitName(second.unitId)}</h2>
          <div class="points">${second.points} PT</div>
          <div class="step-num">2°</div>
        </div>
      ` : ''}
      
      ${first ? `
        <div class="podium-step step-1">
          <h2>${getUnitName(first.unitId)}</h2>
          <div class="points">${first.points} PT</div>
          <div class="step-num" style="font-size: 50px;">1°</div>
        </div>
      ` : ''}
      
      ${third ? `
        <div class="podium-step step-3">
          <h2>${getUnitName(third.unitId)}</h2>
          <div class="points">${third.points} PT</div>
          <div class="step-num">3°</div>
        </div>
      ` : ''}
    </div>

    <h3>Classifica Completa</h3>
    <table>
      <thead>
        <tr>
          <th width="10%" class="center">Pos.</th>
          <th width="40%">Nome</th>
          <th width="10%" class="center">PT</th>
          <th width="10%" class="center">Giocate</th>
          <th width="10%" class="center">Vinte</th>
          <th width="10%" class="center">Pareggi</th>
          <th width="10%" class="center">GF</th>
          <th width="10%" class="center">GS</th>
        </tr>
      </thead>
      <tbody>
  `;

  standings.forEach((row, idx) => {
    printContent += `
      <tr>
        <td class="center">${idx + 1}°</td>
        <td class="bold">${getUnitName(row.unitId)}</td>
        <td class="center bold">${row.points}</td>
        <td class="center">${row.matchesPlayed}</td>
        <td class="center">${row.matchesWon}</td>
        <td class="center">${row.matchesDrawn}</td>
        <td class="center">${row.gamesFor}</td>
        <td class="center">${row.gamesAgainst}</td>
      </tr>
    `;
  });

  printContent += `</tbody></table></body></html>`;

  const printWindow = window.open('', '_blank');
  if (printWindow) {
    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => printWindow.print(), 500);
  }
}

// NUOVA FUNZIONE: Stampa solo il QR Code in formato A4
export function printQrCode(tournament: Tournament) {
  const publicUrl = getPublicUrl(tournament);

  let printContent = `
    <html><head><title>QR Code - ${tournament.name}</title>
    <style>
      body { 
        font-family: sans-serif; 
        margin: 0; 
        padding: 0; 
        display: flex; 
        flex-direction: column; 
        align-items: center; 
        justify-content: center; 
        height: 100vh; 
        text-align: center;
        color: black;
      }
      h1 { font-size: 32px; text-transform: uppercase; margin-bottom: 10px; }
      h2 { font-size: 20px; font-weight: normal; margin-bottom: 40px; color: #333; }
      .qr-wrapper { padding: 20px; border: 4px solid black; border-radius: 20px; }
      img { width: 400px; height: 400px; display: block; }
      .instructions { font-size: 24px; font-weight: bold; margin-top: 30px; text-transform: uppercase; }
      @media print { 
        body { padding: 0; } 
        @page { margin: 2cm; }
      }
    </style>
    </head><body>
    
    <h1>${tournament.name}</h1>
    <h2>${tournament.location || ""}</h2>

    <div class="qr-wrapper">
      <img src="https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=${encodeURIComponent(publicUrl)}" alt="QR Code" />
    </div>
    
    <div class="instructions">
      Inquadra il QR Code<br/>
      per aggiornamenti in tempo reale!
    </div>

    </body></html>
  `;

  const printWindow = window.open('', '_blank');
  if (printWindow) {
    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => printWindow.print(), 500);
  }
}