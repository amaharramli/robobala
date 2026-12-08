export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect width="40" height="40" rx="11" fill="#2563EB" />
      <rect x="18.5" y="4" width="3" height="7" rx="1.5" fill="#fff" />
      <circle cx="20" cy="5" r="3" fill="#F97316" />
      <path d="M8 18a8 8 0 0 1 8-8h8a8 8 0 0 1 8 8v8a6 6 0 0 1-6 6H14a6 6 0 0 1-6-6z" fill="#fff" />
      <circle cx="15" cy="20" r="3.2" fill="#0F172A" />
      <circle cx="25" cy="20" r="3.2" fill="#0F172A" />
      <circle cx="16" cy="19" r="1" fill="#10B981" />
      <circle cx="26" cy="19" r="1" fill="#10B981" />
      <rect x="15.5" y="26" width="9" height="2.2" rx="1.1" fill="#F97316" />
      <rect x="4" y="17" width="3" height="8" rx="1.5" fill="#93C5FD" />
      <rect x="33" y="17" width="3" height="8" rx="1.5" fill="#93C5FD" />
    </svg>
  );
}

export function Logo({ tone = "light" }: { tone?: "light" | "dark" }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className={`font-heading text-xl font-bold tracking-tight ${tone === "dark" ? "text-white" : "text-navy"}`}>
        Robo<span className="text-energy">Bala</span>
      </span>
    </span>
  );
}
