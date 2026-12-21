type EmptyStateProps = {
  title: string;
  body: string;
  icon?: "leaf" | "chart" | "calendar" | "spark";
};

function EmptyIcon({ icon }: { icon: NonNullable<EmptyStateProps["icon"]> }) {
  return (
    <span
      aria-hidden="true"
      className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-green-100 text-green-700"
    >
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8">
        {icon === "leaf" ? (
          <path
            d="M5 19c8-1 13-6 14-14-8 1-13 6-14 14Z"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : null}
        {icon === "chart" ? (
          <path d="M4 19V10M10 19V5M16 19v-7M20 19H3" strokeLinecap="round" />
        ) : null}
        {icon === "calendar" ? (
          <>
            <rect x="4" y="5" width="16" height="15" rx="2" />
            <path d="M8 3v4M16 3v4M4 10h16" strokeLinecap="round" />
          </>
        ) : null}
        {icon === "spark" ? (
          <path
            d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"
            strokeLinecap="round"
          />
        ) : null}
      </svg>
    </span>
  );
}

export function EmptyState({ title, body, icon = "spark" }: EmptyStateProps) {
  return (
    <section className="surface-card rounded-3xl p-5">
      <EmptyIcon icon={icon} />
      <h2 className="font-serif text-xl">{title}</h2>
      <p className="mt-2 max-w-xl text-sm leading-6 text-muted">{body}</p>
    </section>
  );
}
