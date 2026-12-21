export function BrandMark({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="7" fill="currentColor" opacity="0.96" />
      <path
        d="M8.5 9.5C8.5 8.67 9.17 8 10 8H19.5L23.5 12V22.5C23.5 23.33 22.83 24 22 24H10C9.17 24 8.5 23.33 8.5 22.5V9.5Z"
        stroke="var(--bg)"
        strokeWidth="1.6"
      />
      <path
        d="M12 18.5L20 13.5"
        stroke="var(--solana)"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      <path
        d="M12 13.8H15.2"
        stroke="var(--bg)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M16.8 19.2H20"
        stroke="var(--bg)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
