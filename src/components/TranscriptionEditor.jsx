import { Download } from 'lucide-react';

export default function TranscriptionEditor({ value, onChange, onDownload }) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-panel">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-950">Transcripción original</h2>
          <p className="mt-1 text-sm text-slate-600">Corrige aquí cualquier error antes de estructurar el presupuesto.</p>
        </div>
        <button
          type="button"
          onClick={onDownload}
          className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          <Download size={16} />
          TXT
        </button>
      </div>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={12}
        className="w-full resize-y rounded-md border border-slate-300 bg-white p-3 text-sm leading-6 text-slate-900 outline-none transition focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100"
        placeholder="La transcripción aparecerá aquí. También puedes pegar texto manualmente."
      />
    </section>
  );
}
