import { FileUp, Plus } from 'lucide-react';

export default function FileUploader({ onFilesAdded }) {
  function handleDrop(event) {
    event.preventDefault();
    onFilesAdded([...event.dataTransfer.files]);
  }

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-panel" onDragOver={(event) => event.preventDefault()} onDrop={handleDrop}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-950">Subir documentos</h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">
            Arrastra presupuestos, fotos, capturas o PDFs. Puedes añadir más archivos después.
          </p>
        </div>
      </div>

      <label className="mt-5 flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-cyan-300 bg-cyan-50/60 px-5 py-10 text-center transition hover:bg-cyan-50">
        <FileUp className="text-cyan-700" size={34} />
        <span className="mt-3 text-base font-semibold text-slate-950">Soltar archivos o seleccionar</span>
        <span className="mt-1 text-sm text-slate-600">JPG, JPEG, PNG, WEBP, capturas y PDF multipágina</span>
        <input
          type="file"
          accept="image/*,application/pdf"
          multiple
          className="sr-only"
          onChange={(event) => onFilesAdded([...event.target.files])}
        />
      </label>

      <label className="mt-3 inline-flex cursor-pointer items-center justify-center gap-2 rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
        <Plus size={16} />
        Añadir más archivos
        <input type="file" accept="image/*,application/pdf" multiple className="sr-only" onChange={(event) => onFilesAdded([...event.target.files])} />
      </label>
    </section>
  );
}
