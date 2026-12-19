export function CurrentRoleBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-2.5 py-0.5 text-xs font-medium text-accent-foreground">
      <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
      Current role
    </span>
  );
}
