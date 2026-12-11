import { useEffect, useState } from "react";
import { Link } from "react-router";
import * as RD from "@radix-ui/react-dialog";
import { ArrowRight, Menu, X } from "lucide-react";
import { Mark } from "@/components/ui/Logo";

export const SECTIONS = [
  { id: "beranda", label: "Beranda" },
  { id: "fitur", label: "Fitur" },
  { id: "multi-kost", label: "Multi-kost" },
  { id: "cara-kerja", label: "Cara kerja" },
  { id: "penghuni", label: "Aplikasi penghuni" },
  { id: "tanya-jawab", label: "Tanya jawab" },
] as const;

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
      // Garis tengah atas layar: bagian yang melewati 35% tinggi layar dianggap aktif.
      { rootMargin: "-35% 0px -60% 0px", threshold: [0, 0.25, 0.5, 1] },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return active;
}

/**
 * Navbar halaman depan (mengikuti pola NALAR):
 * di puncak halaman selebar layar dengan garis bawah tipis; setelah digulir menjadi pil putih melayang;
 * bersembunyi saat menggulir ke bawah dan muncul lagi saat menggulir ke atas (atau saat ada fokus keyboard).
 */
export function LandingNav() {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const active = useActiveSection();

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      if (y < 160) setHidden(false);
      else if (Math.abs(y - last) > 6) setHidden(y > last);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header data-scrolled={scrolled} data-hidden={hidden && !open} className="landing-nav">
      <div className="landing-nav-inner">
        <a href="#beranda" className="landing-brand no-underline" aria-label="SiKost, kembali ke atas">
          <Mark size={26} />
          <span>SiKost</span>
        </a>

        <nav aria-label="Bagian halaman" className="hidden items-center gap-3.5 lg:flex">
          <ul className="landing-tray">
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  aria-current={active === s.id ? "true" : undefined}
                  className="landing-tab"
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <Link to="/login" className="landing-cta">
            <span>
              Masuk<span className="hidden sm:inline"> ke SiKost</span>
            </span>
            <ArrowRight size={15} aria-hidden />
          </Link>
          <RD.Root open={open} onOpenChange={setOpen}>
            <RD.Trigger className="landing-burger lg:hidden" aria-label="Buka menu">
              <Menu size={18} aria-hidden />
            </RD.Trigger>
            <RD.Portal>
              <RD.Overlay className="fixed inset-0 z-50 bg-[rgba(21,33,59,0.32)] data-[state=open]:animate-[fade-in_160ms_ease-out]" />
              <RD.Content className="fixed inset-y-0 left-0 z-50 flex w-[300px] max-w-[85vw] flex-col bg-paper shadow-[0_24px_60px_-20px_rgba(21,33,59,0.4)] data-[state=open]:animate-[drawer-in_220ms_ease-out]">
                <div className="flex items-center justify-between border-b border-rule px-5 py-4">
                  <RD.Title className="text-[17px] font-bold">Menu</RD.Title>
                  <RD.Close className="landing-burger" aria-label="Tutup menu">
                    <X size={16} aria-hidden />
                  </RD.Close>
                </div>
                <RD.Description className="px-5 pt-4 text-[13px] text-ink-2">
                  Bagian halaman dan masuk
                </RD.Description>
                <nav aria-label="Bagian halaman" className="flex flex-col px-3 py-2">
                  {SECTIONS.map((s) => (
                    <a
                      key={s.id}
                      href={`#${s.id}`}
                      onClick={() => setOpen(false)}
                      aria-current={active === s.id ? "true" : undefined}
                      className="rounded-xl px-3 py-3 text-[16px] font-semibold text-ink no-underline hover:bg-wall aria-[current=true]:text-carbon"
                    >
                      {s.label}
                    </a>
                  ))}
                </nav>
                <div className="px-5 pt-2">
                  <Link to="/login" className="btn btn-primary btn-lg w-full !rounded-xl">
                    Masuk ke SiKost
                  </Link>
                </div>
              </RD.Content>
            </RD.Portal>
          </RD.Root>
        </div>
      </div>
    </header>
  );
}
