type EmptyStateProps = {
  title: string;
  body: string;
  icon?: "leaf" | "chart" | "calendar" | "spark";
};

function EmptyIcon({ icon }: { icon: NonNullable<EmptyStateProps["icon"]> }) {
  return (
    <span
      aria-hidden="true"
      className="mb-3 inline-flex h-14 w-14 items-center justify-center rounded-[1.25rem] bg-green-100 text-green-700"
    >
      <svg viewBox="0 0 32 32" className="h-8 w-8" fill="none">
        {icon === "leaf" ? (
          <>
            <path d="M16 5.5c7.2 3 10.6 9.4 10.2 17.2C17.8 22.4 11.4 18.6 8.8 11.6 11.6 8.6 14 6.6 16 5.5Z" fill="currentColor" />
            <path d="M15.4 10.2c.4 4.4 2.1 8 5.6 11.2" stroke="#fffdf8" strokeWidth="1.6" strokeLinecap="round" />
          </>
        ) : null}
        {icon === "chart" ? (
          <>
            <rect x="6" y="16" width="4.2" height="9" rx="1.4" fill="currentColor" opacity="0.55" />
            <rect x="13.8" y="8" width="4.2" height="17" rx="1.4" fill="currentColor" />
            <rect x="21.6" y="12.5" width="4.2" height="12.5" rx="1.4" fill="currentColor" opacity="0.75" />
          </>
        ) : null}
        {icon === "calendar" ? (
          <>
            <rect x="5.5" y="8" width="21" height="18" rx="4" fill="currentColor" opacity="0.18" />
            <rect x="5.5" y="8" width="21" height="18" rx="4" stroke="currentColor" strokeWidth="1.8" />
            <path d="M11 5.5v5M21 5.5v5M5.5 14h21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="12" cy="19.5" r="1.4" fill="currentColor" />
            <circle cx="16" cy="19.5" r="1.4" fill="currentColor" />
            <circle cx="20" cy="19.5" r="1.4" fill="currentColor" />
          </>
        ) : null}
        {icon === "spark" ? (
          <>
            <circle cx="16" cy="16" r="5.2" fill="#C4A35A" />
            <path
              d="M16 5.5v3M16 23.5v3M5.5 16h3M23.5 16h3M8.4 8.4l2.1 2.1M21.5 21.5l2.1 2.1M8.4 23.6l2.1-2.1M21.5 10.5l2.1-2.1"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </>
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
