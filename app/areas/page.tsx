import { PageHeading } from "@/components/ui/page-heading";
import { LIFE_AREAS } from "@/lib/navigation";

export default function AreasPage() {
  return (
    <>
      <PageHeading
        eyebrow="Areas"
        title="Life areas"
        body="These are the starting areas from the roadmap. Custom categories come later."
      />
      <ul className="grid gap-3 sm:grid-cols-2">
        {LIFE_AREAS.map((area) => (
          <li
            key={area.name}
            className="rounded-3xl border border-line bg-surface px-4 py-4"
          >
            <p className="font-semibold">{area.name}</p>
            <p className="mt-1 text-sm text-muted">{area.hint}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
