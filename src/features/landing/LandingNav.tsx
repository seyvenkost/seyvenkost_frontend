import { useEffect, useState } from "react";
import { Link } from "react-router";
import * as RD from "@radix-ui/react-dialog";
import { ArrowRight, Menu, X } from "lucide-react";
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
 * Navbar halaman depan: menu dan dua tautan di kiri, logo di tengah, dua tautan dan tombol masuk di kanan.
 * Di atas latar biru beranda tampil transparan dengan teks putih; setelah digulir menjadi pil putih melayang.
 */
export function LandingNav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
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
        <div className="landing-side">
          <RD.Root open={open} onOpenChange={setOpen}>
            <RD.Trigger className="landing-burger" aria-label="Buka menu">
              <Menu size={18} aria-hidden />
            </RD.Trigger>
            <RD.Portal>
              <RD.Overlay className="fixed inset-0 z-50 bg-[rgba(10,25,50,0.32)] data-[state=open]:animate-[fade-in_160ms_ease-out]" />
              <RD.Content className="fixed inset-y-0 left-0 z-50 flex w-[320px] max-w-[86vw] flex-col bg-[#f7fbff] text-[#0f1e33] shadow-[0_24px_60px_-20px_rgba(15,40,80,0.45)] data-[state=open]:animate-[drawer-in_220ms_ease-out]">
                <div className="flex items-center justify-between border-b border-[#e3ebf4] px-5 py-4">
                  <RD.Title className="text-[17px] font-bold">Menu</RD.Title>
                  <RD.Close className="landing-drawer-close" aria-label="Tutup menu">
                    <X size={16} aria-hidden />
                  </RD.Close>
                </div>
                <RD.Description className="px-5 pt-4 text-[13px] text-[#55657a]">
                  Bagian halaman dan masuk
                </RD.Description>
                <nav aria-label="Bagian halaman" className="flex flex-col px-3 py-2">
                  {SECTIONS.map((s) => (
                    <a
                      key={s.id}
                      href={`#${s.id}`}
                      onClick={() => setOpen(false)}
                      aria-current={active === s.id ? "true" : undefined}
                      className="rounded-xl px-3 py-3 text-[16px] font-semibold text-[#0f1e33] no-underline hover:bg-[#eef4fa] aria-[current=true]:text-[#1769c2]"
                    >
                      {s.label}
                    </a>
                  ))}
                </nav>
                <div className="px-5 pt-2">
                  <Link to="/login" className="lp-pill lp-pill-primary w-full">
                    Masuk ke SiKost
                  </Link>
                </div>
              </RD.Content>
            </RD.Portal>
          </RD.Root>
          <nav aria-label="Bagian halaman" className="ml-6 hidden items-center gap-1 lg:flex">
            {LEFT.map((s) => (
              <Tab key={s.id} {...s} active={active} />
            ))}
          </nav>
        </div>

        <a href="#beranda" className="landing-brand" aria-label="SiKost, kembali ke atas">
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
