export default function Loading() {
  return (
    <main
      aria-label="Memuat katalog"
      className="mx-auto min-h-[50vh] w-full max-w-7xl animate-pulse px-4 py-12 sm:px-6"
    >
      <div className="h-32 border-y border-soft-zinc bg-white" />
      <div className="mt-10 h-10 max-w-sm bg-light-zinc" />
      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="aspect-square border border-soft-zinc bg-white"
          />
        ))}
      </div>
    </main>
  );
}
