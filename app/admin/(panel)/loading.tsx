import { Container } from "@/components/layout/container";

export default function AdminPanelLoading() {
  return (
    <main className="flex-1">
      <Container className="flex flex-col gap-6 py-8">
        <div className="h-20 animate-pulse border-b border-soft-zinc bg-light-zinc" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <div
              key={index}
              className="h-24 animate-pulse border border-soft-zinc bg-white"
            />
          ))}
        </div>
        <div className="h-72 animate-pulse border border-soft-zinc bg-white" />
      </Container>
    </main>
  );
}
