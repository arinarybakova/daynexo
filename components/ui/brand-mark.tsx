export function BrandMark({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const box = size === "sm" ? "h-9 w-9" : size === "lg" ? "h-14 w-14" : "h-11 w-11";

  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center justify-center rounded-[1.15rem] bg-green-100 text-green-700 ${box}`}
    >
      <svg viewBox="0 0 40 40" className="h-[70%] w-[70%]" fill="none">
        <circle cx="20" cy="18" r="7.5" fill="#C4A35A" opacity="0.9" />
        <path
          d="M6 27.5c4.2-3.4 8.2-5 14-5s9.8 1.6 14 5"
          stroke="#557A5C"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M9 31.5c3.4-2.2 6.8-3.2 11-3.2s7.6 1 11 3.2"
          stroke="#9270B8"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}
