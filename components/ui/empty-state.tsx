type EmptyStateProps = {
  title: string;
  body: string;
};

export function EmptyState({ title, body }: EmptyStateProps) {
  return (
    <section className="rounded-3xl border border-line bg-surface p-5 shadow-[0_8px_24px_rgba(41,53,46,0.04)]">
      <h2 className="font-serif text-xl">{title}</h2>
      <p className="mt-2 max-w-xl text-sm leading-6 text-muted">{body}</p>
    </section>
  );
}
