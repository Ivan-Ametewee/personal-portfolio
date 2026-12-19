/** Temporary page body until the real page for a route is implemented. */
export function PlaceholderPage({ title }: { title: string }) {
  return (
    <section className="container-page py-section">
      <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
    </section>
  );
}
