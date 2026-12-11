import { useEffect, useRef } from "react";
import { useSearchParams, Link } from "react-router";
import { AlertTriangle, BellRing, ChevronRight, FilePlus2, FileSignature, LayoutGrid, Wallet } from "lucide-react";
import type { ActionItem } from "@/api/types";
import { ButtonLink, ErrorState, LoadingBlock, SectionTitle } from "@/components/ui";
import { formatRupiah } from "@/lib/money";
import { monthName } from "@/lib/date";
import { useActions, useBoard, useSettings, useSummary, useToday } from "./api";
import { FloorLegend, FloorPlan } from "./components/FloorPlan";
import { RoomPanel } from "./components/RoomPanel";

function actionLink(a: ActionItem): string {
  switch (a.kind) {
    case "payment_pending":
      return `/pembayaran?id=${a.ref_id}`;
    case "ticket_new":
    case "ticket_urgent":
      return "/kerusakan";
    case "device_offline":
      return "/listrik";
    default:
      return `/?kamar=${a.room_code}`;
  }
}

/** A2 Papan: denah kamar berwarna + panel kamar (docs/10 A2). */
export function BoardPage() {
  const [params, setParams] = useSearchParams();
  const selected = params.get("kamar");
  const board = useBoard();
  const summary = useSummary();
  const actions = useActions();
  const settings = useSettings();
  const today = useToday();
  const panelRef = useRef<HTMLDivElement>(null);
  const userPicked = useRef(false);

  // Di bawah xl panel berada di bawah denah: gulir ke panel setelah kamar dipilih.
  useEffect(() => {
    if (!selected || !userPicked.current) return;
    userPicked.current = false;
    if (window.matchMedia("(max-width: 1279px)").matches) {
      panelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [selected]);

  const select = (code: string | null) => {
    userPicked.current = true;
    const next = new URLSearchParams(params);
    if (code && code !== selected) next.set("kamar", code);
    else next.delete("kamar");
    setParams(next, { replace: true });
  };

  if (board.isError) return <ErrorState error={board.error} onRetry={() => board.refetch()} />;
  const s = summary.data;
  const selectedItem = board.data?.data.find((i) => i.code === selected);

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-[640px]">
          <div className="flex items-center gap-3 [&>h2]:mb-0">
            <span className="icon-tile">
              <LayoutGrid size={19} strokeWidth={1.9} aria-hidden />
            </span>
            <p className="text-sm font-semibold text-ink-2">{s ? `Papan · ${monthName(s.month)}` : "Papan"}</p>
          </div>
          {s ? (
            <h1 className="font-display mt-3 text-[28px] leading-[1.18]">
              {s.paid_count} dari {s.occupied} penghuni sudah lunas bulan ini.{" "}
              {s.outstanding > 0 ? (
                <span className="font-semibold text-ink-2">
                  Sisa tagihan {formatRupiah(s.outstanding)} di {s.outstanding_rooms} kamar.
                </span>
              ) : (
                <span className="text-ink-2">Tidak ada sisa tagihan.</span>
              )}
            </h1>
          ) : (
            <LoadingBlock lines={1} />
          )}
          {s?.power_notes.length ? (
            <p className="mt-2 flex items-center gap-1.5 text-sm text-ink-2">
              <AlertTriangle size={15} aria-hidden /> {s.power_notes.join(" · ")}
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-2">
          <ButtonLink to="/tagihan/baru">
            <FilePlus2 size={16} aria-hidden /> Buat tagihan manual
          </ButtonLink>
          <ButtonLink to="/kontrak/baru" variant="primary">
            <FileSignature size={16} aria-hidden /> Buat kontrak
          </ButtonLink>
        </div>
      </header>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_400px]">
        <section className="card-sky flex min-w-0 flex-col gap-4 p-4 sm:p-5" aria-label="Denah kamar">
          {board.isPending ? (
            <LoadingBlock lines={6} label="Memuat denah" />
          ) : (
            <FloorPlan
              floors={board.data.floor_plan}
              items={board.data.data}
              selected={selected}
              onSelect={(c) => select(c)}
            />
          )}
          <hr className="rule-dashed" />
          <FloorLegend />
        </section>

        <div ref={panelRef} className="flex scroll-mt-4 flex-col gap-4 xl:sticky xl:top-6">
          {selectedItem && today ? (
            <RoomPanel
              key={selectedItem.code}
              item={selectedItem}
              today={today}
              property={settings.data ? { name: settings.data.name, address: settings.data.address } : undefined}
              onClose={() => select(null)}
            />
          ) : (
            <>
              <section className="card-sky p-5" aria-labelledby="perlu-tindakan">
                <div id="perlu-tindakan" className="flex items-center gap-3 [&>h2]:mb-0">
                  <span className="icon-tile">
                    <BellRing size={18} strokeWidth={1.9} aria-hidden />
                  </span>
                  <SectionTitle>Perlu tindakan</SectionTitle>
                  {actions.data?.length ? (
                    <span className="num ml-auto text-[13px] font-semibold text-late-ink">{actions.data.length}</span>
                  ) : null}
                </div>
                {actions.isPending ? (
                  <LoadingBlock lines={3} />
                ) : actions.data?.length ? (
                  <ul className="mt-2 flex flex-col">
                    {actions.data.map((a) => (
                      <li key={`${a.kind}-${a.ref_id}`} className="border-t border-rule first:border-t-0">
                        <Link
                          to={actionLink(a)}
                          className="flex items-center gap-3 py-2.5 text-sm hover:text-carbon"
                        >
                          <span className="plate plate-sm">{a.room_code}</span>
                          <span className="flex-1">{a.text}</span>
                          <ChevronRight size={16} aria-hidden className="text-ink-3" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-sm text-ink-2">Tidak ada yang perlu ditindak. Semua beres.</p>
                )}
              </section>
              {s ? (
                <section className="card-sky p-5">
                  <div className="flex items-center gap-3 [&>h2]:mb-0">
                    <span className="icon-tile">
                      <Wallet size={18} strokeWidth={1.9} aria-hidden />
                    </span>
                    <SectionTitle>{monthName(s.month).split(" ")[0]} sejauh ini</SectionTitle>
                  </div>
                  <dl className="mt-3 grid grid-cols-2 gap-2.5">
                    <div className="stat-field">
                      <dt className="text-[12.5px] text-ink-2">Pemasukan</dt>
                      <dd className="num font-display text-lg">{formatRupiah(s.income)}</dd>
                    </div>
                    <div className="stat-field">
                      <dt className="text-[12.5px] text-ink-2">Pengeluaran</dt>
                      <dd className="num font-display text-lg">{formatRupiah(s.expense)}</dd>
                    </div>
                    <div className="stat-field">
                      <dt className="text-[12.5px] text-ink-2">Kamar terisi</dt>
                      <dd className="num font-display text-lg">
                        {s.occupied}/{s.total_rooms}
                      </dd>
                    </div>
                    <div className="stat-field">
                      <dt className="text-[12.5px] text-ink-2">Bukti menunggu</dt>
                      <dd className="num font-display text-lg">{s.pending_payments}</dd>
                    </div>
                  </dl>
                </section>
              ) : null}
              <p className="px-1 text-[13px] text-ink-2">Pilih kamar di denah untuk melihat tagihan, listrik, dan pintu.</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
