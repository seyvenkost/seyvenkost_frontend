import { useId } from "react";

/** Hiasan halaman depan: tanda SiKost bergaris, kelopak garis tipis, dan teks melengkung. */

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

const PETAL = "M0 0 C -150 -210 -130 -540 0 -700 C 130 -540 150 -210 0 0 Z";
const ANGLES = [-72, -48, -24, 0, 24, 48, 72];

/** Kelopak garis tipis yang mekar dari tengah bawah, untuk latar bagian. */
export function Petals({ tone = "light" }: { tone?: "light" | "warm" }) {
  const stroke = tone === "light" ? "rgb(255 255 255 / 0.22)" : "rgb(150 100 40 / 0.13)";
  return (
    <svg
      className="lp-petals"
      viewBox="0 0 1000 640"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      stroke={stroke}
      strokeWidth="1"
      aria-hidden
    >
      <g transform="translate(500 760)">
        {ANGLES.map((a) => (
          <path key={a} d={PETAL} transform={`rotate(${a})`} vectorEffect="non-scaling-stroke" />
        ))}
        {ANGLES.map((a) => (
          <path
            key={`s${a}`}
            d={PETAL}
            transform={`rotate(${a + 12}) scale(0.62)`}
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </g>
    </svg>
  );
}

/** Tulisan kecil berjarak lebar yang melengkung di bawah logo. */
export function CurvedText({ text, width = 180 }: { text: string; width?: number }) {
  const id = useId();
  return (
    <svg width={width} height={width * 0.22} viewBox="0 0 200 44" aria-hidden className="block">
      <defs>
        <path id={id} d="M 14 8 Q 100 52 186 8" />
      </defs>
      <circle cx="10" cy="6" r="1.6" fill="currentColor" fillOpacity="0.6" />
      <circle cx="190" cy="6" r="1.6" fill="currentColor" fillOpacity="0.6" />
      <text fill="currentColor" fillOpacity="0.85" fontSize="10.5" letterSpacing="5.5" fontWeight="500">
        <textPath href={`#${id}`} startOffset="50%" textAnchor="middle">
          {text}
        </textPath>
      </text>
    </svg>
  );
}
