import { Header } from "@/components/layout/header";
import { WizardShell } from "./components/wizard-shell";

export default function NewTournamentPage() {
  return (
    <>
      <Header
        title="Nuovo torneo"
        subtitle="Crea un nuovo torneo in pochi passi"
      />
      <main className="flex-1 p-8">
        <WizardShell />
      </main>
    </>
  );
}