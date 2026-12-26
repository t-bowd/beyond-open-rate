const ARM = "M-10-50h20L7-8h-14z";

/** The lime asterisk. Keeps the real "*" in the text for search and copy/paste. */
export function Asterisk() {
  return (
    <span className="bm-ast">
      <span className="bm-sr">*</span>
      <svg viewBox="-50 -50 100 100" aria-hidden="true">
        {[0, 60, 120, 180, 240, 300].map((deg) => (
          <path key={deg} d={ARM} transform={`rotate(${deg})`} />
        ))}
        <circle r="12" />
      </svg>
    </span>
  );
}

export function DiagonalArrow() {
  return (
    <svg className="bm-arr" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 2v3h13.8L2 19.8 4.2 22 19 7.2V21h3V2z" />
    </svg>
  );
}

export function LogoBars() {
  return (
    <svg viewBox="8 8 35 32" aria-hidden="true">
      <rect x="8" y="28" width="6.5" height="12" rx="3.25" />
      <rect x="17.5" y="22" width="6.5" height="18" rx="3.25" />
      <rect x="27" y="16" width="6.5" height="24" rx="3.25" />
      <rect x="36.5" y="8" width="6.5" height="32" rx="3.25" />
    </svg>
  );
}
