import { Container } from "@/components/layout/container";

export default function AdminLoginLoading() {
  return (
    <main className="flex-1">
      <Container className="grid min-h-[65vh] place-items-center py-12">
        <div
          aria-label="Memuat halaman admin"
          className="h-72 w-full max-w-md animate-pulse border border-soft-zinc bg-white"
        />
      </Container>
    </main>
  );
}
