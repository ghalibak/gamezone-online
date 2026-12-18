export default function Logo({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="GAMEZONE logo" className="shrink-0">
      <defs><linearGradient id="gzlogo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#8b80f5" /><stop offset="1" stopColor="#4a3fbd" /></linearGradient></defs>
      <rect width="64" height="64" rx="16" fill="url(#gzlogo)" />
      <rect x="11" y="21" width="42" height="24" rx="12" fill="#fff" />
      <rect x="19" y="31" width="12" height="3.4" rx="1.7" fill="#4a3fbd" /><rect x="23.3" y="26.7" width="3.4" height="12" rx="1.7" fill="#4a3fbd" />
      <circle cx="41" cy="29.5" r="2.6" fill="#4a3fbd" /><circle cx="46" cy="35" r="2.6" fill="#4a3fbd" />
    </svg>
  );
}
