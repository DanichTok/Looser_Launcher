export function Logo({ size = 40, color = '#fff' }: { size?: number; color?: string }) {
  return (
    <svg
      className="logo-svg"
      width={size}
      height={size}
      viewBox="0 0 512 512"
      fill="none"
      aria-hidden
    >
      <rect
        x="28"
        y="28"
        width="456"
        height="456"
        rx="96"
        stroke={color}
        strokeWidth="44"
      />
      <circle cx="186" cy="205" r="36" fill={color} />
      <circle cx="326" cy="205" r="36" fill={color} />
      <path
        d="M158 358 Q256 278 354 358"
        stroke={color}
        strokeWidth="42"
        strokeLinecap="round"
      />
    </svg>
  );
}
