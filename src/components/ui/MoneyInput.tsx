import type { InputHTMLAttributes } from "react";
import { formatNumber, parseRupiah } from "@/lib/money";
import { cx } from "@/lib/cx";

interface MoneyInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type"> {
  /** Nilai rupiah utuh. */
  value: number;
  onChange: (value: number) => void;
}

/** Input rupiah: prefiks "Rp" tetap, ribuan diformat saat mengetik (docs/07 §5, docs/09 §6). */
export function MoneyInput({ value, onChange, className, ...rest }: MoneyInputProps) {
  return (
    <div
      className={cx(
        "flex h-11 items-center rounded-[var(--radius-input)] border-[1.5px] border-transparent bg-field px-3.5 transition-colors focus-within:border-carbon focus-within:bg-white",
        rest["aria-invalid"] && "border-late",
        className,
      )}
    >
      <span className="mr-1 font-semibold text-ink-2" aria-hidden>
        Rp
      </span>
      <input
        {...rest}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        className="min-w-0 flex-1 border-0 bg-transparent font-semibold tabular-nums outline-none"
        value={value ? formatNumber(value) : ""}
        placeholder={rest.placeholder ?? "0"}
        onChange={(e) => onChange(parseRupiah(e.target.value))}
      />
    </div>
  );
}
