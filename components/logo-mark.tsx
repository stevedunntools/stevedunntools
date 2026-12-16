/**
 * The "closing the gap" mark, shared by the site header and the print header:
 * the distance between the two sides narrowing each round, down to a deal
 * (the green dot). The phone app's icon is the same mark, drawn by
 * mobile/scripts/make-icons.py; keep the two in step.
 */
export default function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      width="32"
      height="28"
      viewBox="0 0 32 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="1" y="0.85" width="5.45" height="26.3" rx="2.725" fill="#4A90D9" opacity="0.5" />
      <rect x="8.98" y="5" width="5.45" height="18" rx="2.725" fill="#4A90D9" opacity="0.75" />
      <rect x="16.97" y="9.175" width="5.45" height="9.65" rx="2.725" fill="#4A90D9" />
      <circle cx="27.93" cy="14" r="3.07" fill="#34C77B" />
    </svg>
  );
}
