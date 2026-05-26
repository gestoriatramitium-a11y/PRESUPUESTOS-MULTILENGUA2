import { FileText } from 'lucide-react';

export default function OCRPreview({ file, previewUrl }) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-panel">
      <div className="mb-4 flex items-center gap-2">
        <FileText size={18} className="text-cyan-700" />
        <h2 className="text-lg font-semibold text-slate-950">Vista previa</h2>
      </div>
      <div className="flex min-h-[280px] items-center justify-center overflow-hidden rounded-lg bg-slate-100">
        {!file ? (
          <p className="px-6 text-center text-sm text-slate-500">La vista previa aparecerá al subir un archivo.</p>
        ) : file.type === 'application/pdf' ? (
          <div className="px-6 text-center">
            <FileText size={44} className="mx-auto text-cyan-700" />
            <p className="mt-3 font-medium text-slate-900">PDF cargado</p>
            <p className="mt-1 text-sm text-slate-500">Se procesarán sus páginas para OCR.</p>
          </div>
        ) : (
          <img src={previewUrl} alt="Vista previa del presupuesto subido" className="max-h-[420px] w-full object-contain" />
        )}
      </div>
    </section>
  );
}
