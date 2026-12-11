import { useEffect, useState } from "react";
import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { LineMark } from "./art";

export const SECTIONS = [
  { id: "beranda", label: "Beranda" },
  { id: "fitur", label: "Fitur" },
  { id: "multi-kost", label: "Multi-kost" },
  { id: "peran", label: "Untuk siapa" },
  { id: "tanya-jawab", label: "Tanya jawab" },
] as const;

const LEFT = SECTIONS.slice(1, 3);
const RIGHT = SECTIONS.slice(3);

/** Bagian yang sedang terlihat (untuk menyorot menu). */
function useActiveSection() {
  const [active, setActive] = useState<string>(SECTIONS[0].id);
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const els = SECTIONS.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-35% 0px -60% 0px", threshold: [0, 0.25, 0.5, 1] },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return active;
}

function Tab({ id, label, active }: { id: string; label: string; active: string }) {
  return (
    <a href={`#${id}`} aria-current={active === id ? "true" : undefined} className="landing-tab">
      {label}
    </a>
  );
}

/**
 * Navbar halaman depan (tanpa menu samping): dua tautan di kiri, logo di tengah, dua tautan dan tombol masuk di kanan.
 * Di atas latar biru beranda tampil transparan dengan teks putih; setelah digulir menjadi pil putih melayang.
 */
export function LandingNav() {
  const [scrolled, setScrolled] = useState(false);
  const active = useActiveSection();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header data-scrolled={scrolled} className="landing-nav">
      <div className="landing-nav-inner">
        <div className="landing-side !hidden lg:!flex">
          <nav aria-label="Bagian halaman" className="flex items-center gap-1">
            {LEFT.map((s) => (
              <Tab key={s.id} {...s} active={active} />
            ))}
          </nav>
        </div>

        <a
          href="#beranda"
          className="landing-brand justify-self-start lg:justify-self-center"
          aria-label="SiKost, kembali ke atas"
        >
          <LineMark size={30} />
          <span>SiKost</span>
        </a>

        <div className="landing-side justify-end">
          <nav aria-label="Bagian halaman lainnya" className="mr-6 hidden items-center gap-1 lg:flex">
            {RIGHT.map((s) => (
              <Tab key={s.id} {...s} active={active} />
            ))}
          </nav>
          <Link to="/login" className="landing-cta">
            <span>Masuk</span>
            <ArrowRight size={15} aria-hidden />
          </Link>
        </div>
      </div>
    </header>
  );
}
