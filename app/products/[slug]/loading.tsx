import { Container } from "@/components/layout/container";

export default function LoadingProduct() {
  return (
    <main aria-label="Memuat produk" className="animate-pulse">
      <Container className="py-8">
        <div className="mb-6 h-4 w-48 bg-light-zinc" />
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="aspect-square bg-light-zinc lg:col-span-7" />
          <div className="flex flex-col gap-4 lg:col-span-5">
            <div className="h-10 bg-light-zinc" />
            <div className="h-28 bg-light-zinc" />
            <div className="h-20 bg-light-zinc" />
          </div>
        </div>
      </Container>
    </main>
  );
}
