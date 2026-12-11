/** Hiasan halaman depan: tanda SiKost versi garis. */

/** Tanda SiKost versi garis (denah 2x2 kamar), mengikuti warna teks. */
export function LineMark({ size = 40 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden
      className="flex-none transition-[width,height] duration-300"
    >
      <rect x="3" y="3" width="34" height="34" rx="11" />
      <rect x="9.5" y="9.5" width="9.5" height="9.5" rx="2.5" fill="currentColor" fillOpacity="0.9" />
      <rect x="21" y="9.5" width="9.5" height="9.5" rx="2.5" />
      <rect x="9.5" y="21" width="9.5" height="9.5" rx="2.5" />
      <rect x="21" y="21" width="9.5" height="9.5" rx="2.5" />
    </svg>
  );
}
