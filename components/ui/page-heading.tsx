type PageHeadingProps = {
  eyebrow?: string;
  title: string;
  body: string;
};

export function PageHeading({ eyebrow, title, body }: PageHeadingProps) {
  return (
    <header className="mb-5">
      {eyebrow ? (
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-purple-600">
          {eyebrow}
        </p>
      ) : null}
      <h1 className="mt-1 font-serif text-3xl tracking-tight md:text-4xl">{title}</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">{body}</p>
    </header>
  );
}
