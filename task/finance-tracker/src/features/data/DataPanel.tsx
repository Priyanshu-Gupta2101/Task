import { Download, Eraser, RotateCcw, Upload } from "lucide-react";
import { useRef } from "react";
import { Button } from "../../components/ui/Button";

interface DataPanelProps {
  onExport: () => void;
  onImportFile: (file: File) => void;
  onReset: () => void;
  onClear: () => void;
  canExport: boolean;
}

export function DataPanel({ onExport, onImportFile, onReset, onClear, canExport }: DataPanelProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  return (
    <section className="card p-5 sm:p-6" aria-labelledby="data-title">
      <h2 id="data-title" className="text-base font-semibold tracking-tight">
        Your data
      </h2>
      <p className="mt-0.5 text-sm text-ink-2">Stored only in this browser. Export any time.</p>
      <div className="mt-4 grid grid-cols-[repeat(auto-fit,minmax(9.5rem,1fr))] gap-2">
        <Button size="sm" icon={<Download size={15} aria-hidden />} onClick={onExport} disabled={!canExport}>
          Export CSV
        </Button>
        <Button size="sm" icon={<Upload size={15} aria-hidden />} onClick={() => fileRef.current?.click()}>
          Import CSV
        </Button>
        <Button size="sm" variant="ghost" icon={<RotateCcw size={15} aria-hidden />} onClick={onReset}>
          Reset demo data
        </Button>
        <Button size="sm" variant="ghost" icon={<Eraser size={15} aria-hidden />} onClick={onClear}>
          Start empty
        </Button>
      </div>
      <input
        ref={fileRef}
        type="file"
        accept=".csv,text/csv"
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onImportFile(file);
          e.target.value = "";
        }}
      />
      <p className="mt-3 text-xs text-muted">
        CSV columns: date, type, category, amount, currency, note.
      </p>
    </section>
  );
}
