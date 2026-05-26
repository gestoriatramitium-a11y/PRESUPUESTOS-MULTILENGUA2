import { ArrowDown, ArrowUp, Trash2 } from 'lucide-react';

export default function FilePreviewList({ documents, selectedId, onSelect, onMove, onRemove }) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-panel">
      <h2 className="text-lg font-semibold text-slate-950">Miniaturas y orden</h2>
      <p className="mt-1 text-sm text-slate-600">El OCR procesará los documentos en este orden y conservará su origen.</p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {documents.length === 0 ? (
          <div className="rounded-lg bg-slate-50 p-6 text-center text-sm text-slate-500 sm:col-span-2 lg:col-span-3">
            Aún no hay documentos añadidos.
          </div>
        ) : (
          documents.map((document, index) => (
            <article
              key={document.id}
              className={`rounded-lg border p-3 transition ${selectedId === document.id ? 'border-cyan-600 bg-cyan-50' : 'border-slate-200 bg-white'}`}
            >
              <button type="button" onClick={() => onSelect(document.id)} className="block w-full text-left">
                <div className="aspect-[4/3] overflow-hidden rounded-md bg-slate-100">
                  <img src={document.sourceUrl} alt={document.originLabel} className="h-full w-full object-contain" />
                </div>
                <div className="mt-3">
                  <p className="font-semibold text-slate-950">{document.originLabel}</p>
                  <p className="truncate text-xs text-slate-500">{document.fileName}</p>
                </div>
              </button>
              <div className="mt-3 flex items-center justify-between gap-2">
                <div className="flex gap-2">
                  <button type="button" onClick={() => onMove(index, -1)} title="Subir" className="icon-button" disabled={index === 0}>
                    <ArrowUp size={16} />
                  </button>
                  <button type="button" onClick={() => onMove(index, 1)} title="Bajar" className="icon-button" disabled={index === documents.length - 1}>
                    <ArrowDown size={16} />
                  </button>
                </div>
                <button type="button" onClick={() => onRemove(document.id)} title="Eliminar" className="icon-button danger">
                  <Trash2 size={16} />
                </button>
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
