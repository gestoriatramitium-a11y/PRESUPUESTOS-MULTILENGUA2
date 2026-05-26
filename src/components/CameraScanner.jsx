import { Camera } from 'lucide-react';

export default function CameraScanner({ onFilesAdded }) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-panel">
      <h2 className="text-lg font-semibold text-slate-950">Escanear presupuesto</h2>
      <p className="mt-1 text-sm text-slate-600">En móvil abrirá la cámara para fotografiar el presupuesto.</p>
      <label className="mt-4 inline-flex cursor-pointer items-center justify-center gap-2 rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800">
        <Camera size={17} />
        Escanear presupuesto
        <input
          type="file"
          accept="image/*"
          capture="environment"
          className="sr-only"
          onChange={(event) => onFilesAdded([...event.target.files])}
        />
      </label>
    </section>
  );
}
