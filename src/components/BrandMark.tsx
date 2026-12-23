/** An S made of two page leaves, with the page being turned in green where they cross. */
export function BrandMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={(size * 18) / 22} height={size} viewBox="7 5 18 22" aria-hidden="true">
      <path d="M25 5H13.5A6.5 6.5 0 0 0 7 11.5A6.5 6.5 0 0 0 11 17.5L15 11H21ZM7 27H18.5A6.5 6.5 0 0 0 25 20.5A6.5 6.5 0 0 0 21 14.5L17 21H11Z" fill="currentColor" />
      <path d="M15 11L21 14.5L17 21L11 17.5Z" fill="var(--solana)" />
    </svg>
  );
}
