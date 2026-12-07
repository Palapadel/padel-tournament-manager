import { Header } from "@/components/layout/header";

export default function UsersPage() {
  return (
    <>
      <Header title="Utenti" subtitle="Gestione utenti" />
      <main className="flex-1 p-8">
        <div className="bg-white border border-dashed border-border rounded-xl p-12 text-center">
          <h2 className="text-lg font-semibold">Utenti</h2>
        </div>
      </main>
    </>
  );
}