/** Logo Casetrail: hồ sơ vụ việc có đường dấu vết, chấm cam là nguyên nhân. Cùng hình với `app/icon.svg`. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 64 64" className={className}>
      <rect width="64" height="64" rx="15" fill="#0091ff" />
      <rect x="19" y="9" width="34" height="40" rx="6" fill="#7cc6ff" transform="rotate(10 36 29)" />
      <path d="M11 18a5 5 0 0 1 5-5h13l5 6h10a5 5 0 0 1 5 5v25a5 5 0 0 1-5 5H16a5 5 0 0 1-5-5z" fill="#fff" />
      <path d="M19 45l7-10 7 5 7-11" fill="none" stroke="#113264" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="19" cy="45" r="3.5" fill="#113264" />
      <circle cx="40" cy="29" r="5.5" fill="#ffb020" />
    </svg>
  );
}
