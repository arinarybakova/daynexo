export function BrandMark({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const box = size === "sm" ? "h-9 w-9" : size === "lg" ? "h-12 w-12" : "h-10 w-10";

  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center justify-center rounded-[0.95rem] bg-green-700 text-white shadow-[0_8px_18px_rgba(79,154,98,0.28)] ${box}`}
    >
      <svg viewBox="0 0 32 32" className="h-[62%] w-[62%]" fill="none">
        <path
          d="M16 26s-9.2-5.6-9.2-12A5.1 5.1 0 0 1 16 9.2 5.1 5.1 0 0 1 25.2 14C25.2 20.4 16 26 16 26Z"
          fill="white"
        />
        <path
          d="m11.2 15.4 3.1 3.1 6.6-6.8"
          stroke="#4f9a62"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}
