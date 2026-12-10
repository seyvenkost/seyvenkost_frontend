import { useId, type ReactNode } from "react";
import { AlertCircle } from "lucide-react";

export interface FieldControlProps {
  id: string;
  "aria-invalid"?: true;
  "aria-describedby"?: string;
}

interface FieldProps {
  label: string;
  help?: ReactNode;
  error?: string;
  className?: string;
  children: (control: FieldControlProps) => ReactNode;
}

/** Label di atas, bantuan di bawah; error menggantikan bantuan (docs/09 §6 Form). */
export function Field({ label, help, error, className, children }: FieldProps) {
  const id = useId();
  const noteId = `${id}-note`;
  const hasNote = !!error || !!help;
  return (
    <div className={className}>
      <label className="field-label" htmlFor={id}>
        {label}
      </label>
      {children({
        id,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": hasNote ? noteId : undefined,
      })}
      {error ? (
        <div id={noteId} className="field-error" role="alert">
          <AlertCircle size={14} aria-hidden />
          {error}
        </div>
      ) : help ? (
        <div id={noteId} className="field-help">
          {help}
        </div>
      ) : null}
    </div>
  );
}
