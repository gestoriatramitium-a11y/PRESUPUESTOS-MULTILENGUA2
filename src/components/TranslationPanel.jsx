import { Languages } from 'lucide-react';

export default function TranslationPanel({ language, onLanguageChange, onTranslate }) {
  const direction = language === 'es' ? 'es-en' : 'en-es';

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-panel">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Languages size={18} className="text-cyan-700" />
            <h2 className="text-lg font-semibold text-slate-950">Traducción</h2>
          </div>
          <p className="mt-1 text-sm text-slate-600">Traduce textos editables manteniendo importes, cantidades y medidas.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <select value={language} onChange={(event) => onLanguageChange(event.target.value)} className="field min-w-[180px]">
            <option value="es">Presupuesto en español</option>
            <option value="en">Quote in English</option>
          </select>
          <button type="button" onClick={() => onTranslate(direction)} className="inline-flex items-center justify-center gap-2 rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800">
            <Languages size={17} />
            {direction === 'es-en' ? 'Traducir a inglés' : 'Traducir a español'}
          </button>
        </div>
      </div>
    </section>
  );
}
