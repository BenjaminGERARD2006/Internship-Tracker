export default function InternshipsLoading() {
  return (
    <main className="mx-auto w-full max-w-4xl p-8" aria-busy="true" aria-live="polite">
      <h1 className="text-3xl font-bold">Internship Opportunities</h1>
      <p className="mt-2 text-gray-600">Loading internship opportunities…</p>
      <div className="mt-6 space-y-4">
        {[1, 2, 3].map((item) => (
          <div key={item} className="h-28 animate-pulse rounded-lg border bg-gray-100" />
        ))}
      </div>
    </main>
  );
}
