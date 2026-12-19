/** Temporary page body until the real page for a route is implemented. */
export function PlaceholderPage({ title }: { title: string }) {
  return (
    <main className="mx-auto max-w-5xl px-4 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
    </main>
  );
}
