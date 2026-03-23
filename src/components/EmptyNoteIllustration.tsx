/**
 * Inline illustration for the empty editor: linked zettel cards (Zettelkasten).
 * Uses currentColor for theme-aware strokes.
 */
export function EmptyNoteIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 300 200"
      className={className}
      aria-hidden
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Connection lines (behind cards) */}
      <path
        d="M 78 118 C 95 95, 118 82, 142 78"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.25}
        strokeLinecap="round"
        opacity={0.45}
      />
      <path
        d="M 178 78 C 200 82, 218 95, 228 118"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.25}
        strokeLinecap="round"
        opacity={0.45}
      />
      <path
        d="M 118 148 C 138 138, 162 138, 182 148"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.25}
        strokeLinecap="round"
        opacity={0.35}
      />
      {/* Left note card */}
      <rect
        x={36}
        y={96}
        width={56}
        height={72}
        rx={5}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
      />
      <line x1={44} y1={108} x2={84} y2={108} stroke="currentColor" strokeWidth={1} opacity={0.5} strokeLinecap="round" />
      <line x1={44} y1={118} x2={78} y2={118} stroke="currentColor" strokeWidth={1} opacity={0.35} strokeLinecap="round" />
      <line x1={44} y1={128} x2={80} y2={128} stroke="currentColor" strokeWidth={1} opacity={0.35} strokeLinecap="round" />
      <line x1={44} y1={144} x2={72} y2={144} stroke="currentColor" strokeWidth={1} opacity={0.25} strokeLinecap="round" />
      {/* Top center note */}
      <rect
        x={124}
        y={44}
        width={56}
        height={72}
        rx={5}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
      />
      <line x1={132} y1={56} x2={172} y2={56} stroke="currentColor" strokeWidth={1} opacity={0.5} strokeLinecap="round" />
      <line x1={132} y1={66} x2={166} y2={66} stroke="currentColor" strokeWidth={1} opacity={0.35} strokeLinecap="round" />
      <line x1={132} y1={76} x2={168} y2={76} stroke="currentColor" strokeWidth={1} opacity={0.35} strokeLinecap="round" />
      {/* Right note */}
      <rect
        x={212}
        y={96}
        width={56}
        height={72}
        rx={5}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
      />
      <line x1={220} y1={108} x2={260} y2={108} stroke="currentColor" strokeWidth={1} opacity={0.5} strokeLinecap="round" />
      <line x1={220} y1={118} x2={254} y2={118} stroke="currentColor" strokeWidth={1} opacity={0.35} strokeLinecap="round" />
      <line x1={220} y1={128} x2={252} y2={128} stroke="currentColor" strokeWidth={1} opacity={0.35} strokeLinecap="round" />
      {/* Link nodes on connection points */}
      <circle cx={142} cy={78} r={3.5} fill="none" stroke="currentColor" strokeWidth={1.25} />
      <circle cx={150} cy={152} r={3.5} fill="none" stroke="currentColor" strokeWidth={1.25} opacity={0.6} />
    </svg>
  );
}
