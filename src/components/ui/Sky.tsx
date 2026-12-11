/** Gumpalan awan: [kiri %, bawah %, lebar px, opasitas]. */
const CLOUDS: [number, number, number, number][] = [
  [2, 18, 260, 0.9], [10, 8, 340, 0.95], [16, 24, 200, 0.75], [24, 4, 300, 0.95], [30, 16, 220, 0.85],
  [40, -2, 360, 0.95], [50, 8, 300, 0.9], [60, -4, 380, 0.95], [68, 14, 240, 0.85], [76, 4, 320, 0.95],
  [84, 20, 220, 0.8], [92, 10, 300, 0.95], [100, 22, 260, 0.9], [6, 30, 140, 0.55], [95, 33, 150, 0.55],
];

/**
 * Latar langit (login, halaman depan): gradasi biru, awan dari lingkaran putih yang diburamkan,
 * dan busur tipis opsional. Diletakkan di dalam elemen `relative`.
 */
export function Sky({ arcs = false }: { arcs?: boolean }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#a9d8f5_0%,#cfe9fa_45%,#eef6fd_100%)]" />
      {arcs ? (
        <svg className="absolute top-1/2 left-1/2 h-[1100px] w-[1100px] -translate-x-1/2 -translate-y-[28%]" viewBox="0 0 1100 1100">
          <circle cx="550" cy="550" r="420" fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="1.5" />
          <circle cx="550" cy="550" r="540" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="1.5" />
        </svg>
      ) : null}
      <div className="absolute inset-x-0 bottom-0 h-[38%] bg-[linear-gradient(180deg,transparent,rgba(255,255,255,0.9))]" />
      {CLOUDS.map((c, i) => (
        <span
          key={i}
          className="absolute rounded-full bg-white blur-[10px]"
          style={{ left: `${c[0]}%`, bottom: `${c[1]}%`, width: c[2], height: c[2] * 0.62, opacity: c[3], transform: "translateX(-50%)" }}
        />
      ))}
    </div>
  );
}
