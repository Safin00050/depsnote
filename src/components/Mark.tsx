export function Mark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect x="8" y="7" width="36" height="46" rx="7" fill="#fff" stroke="#1b1d27" strokeWidth="2.2" />
      <path d="M36 7h8v8" fill="#ffe1d2" stroke="#1b1d27" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M15 18h20M15 24h15M15 30h11" stroke="#c5c9d6" strokeWidth="2" strokeLinecap="round" />
      <circle cx="18" cy="41" r="3.2" fill="#fd4c00" />
      <circle cx="28" cy="41" r="3.2" fill="#3d6bff" />
      <circle cx="38" cy="41" r="3.2" fill="#1b1d27" />
      <path d="M21.2 41h3.6M31.2 41h3.6" stroke="#1b1d27" strokeWidth="1.6" />
      <g transform="rotate(-14 46 46)">
        <path
          d="M34 38.5c2.2-3.4 8.4-4.2 12.2-1.6 3.2 2.2 3.6 7.2 1.1 10.4-2.8 3.6-9.2 4.4-12.6 1.4-2.8-2.5-2.6-7.2-.7-10.2z"
          fill="#fd4c00"
        />
        <path d="M39.2 45.2h9.2" stroke="#fff7f2" strokeWidth="1.7" strokeLinecap="round" />
        <path d="M40.6 48.4h6.4" stroke="#fff7f2" strokeWidth="1.4" strokeLinecap="round" />
      </g>
    </svg>
  );
}
