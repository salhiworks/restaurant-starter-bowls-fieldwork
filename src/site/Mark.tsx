/** The house mark: a bowl in plan, five sections, the first two filled. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <path d="M16 16L16 4.5A11.5 11.5 0 0 1 26.94 12.45Z" fill="currentColor" />
      <path d="M16 16L26.94 12.45A11.5 11.5 0 0 1 22.76 25.3Z" fill="currentColor" opacity=".55" />
      <circle cx="16" cy="16" r="13.6" fill="none" stroke="currentColor" strokeWidth="2.4" />
      <path d="M16 16L22.76 25.3M16 16L9.24 25.3M16 16L5.06 12.45" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
