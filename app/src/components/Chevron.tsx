/** Disclosure chevron for list rows (points right) and collapsible sections (points down). Decorative. */
export function Chevron({ down }: { down?: boolean }) {
  return (
    <svg className={`chev${down ? " chev-down" : ""}`} viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
      <path d={down ? "M7.4 8.6 12 13.2l4.6-4.6L18 10l-6 6-6-6Z" : "M8.6 16.6 13.2 12 8.6 7.4 10 6l6 6-6 6Z"} fill="currentColor" />
    </svg>
  );
}
