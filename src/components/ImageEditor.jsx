import { Wand2 } from 'lucide-react';

export default function ImageEditor({ document, onChange }) {
  if (!document) {
    return (
      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-panel">
        <h2 className="text-lg font-semibold text-slate-950">Herramientas previas al OCR</h2>
        <p className="mt-4 rounded-lg bg-slate-50 p-6 text-center text-sm text-slate-500">Selecciona una miniatura para ajustar la imagen.</p>
      </section>
    );
  }

  function update(field, value) {
    onChange(document.id, {
      ...document.transforms,
      [field]: value
    });
  }

  function updateCrop(field, value) {
    onChange(document.id, {
      ...document.transforms,
      crop: {
        ...document.transforms.crop,
        [field]: Number(value)
      }
    });
  }

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-panel">
      <div className="flex items-center gap-2">
        <Wand2 size={18} className="text-cyan-700" />
        <h2 className="text-lg font-semibold text-slate-950">Herramientas previas al OCR</h2>
      </div>
      <p className="mt-1 text-sm text-slate-600">{document.originLabel}</p>

      <div className="mt-4 overflow-hidden rounded-lg bg-slate-100">
        <img
          src={document.sourceUrl}
          alt={`Edición de ${document.originLabel}`}
          className="max-h-[360px] w-full object-contain"
          style={{
            filter: `contrast(${document.transforms.contrast}%) brightness(${document.transforms.brightness}%)`,
            transform: `rotate(${document.transforms.rotation + document.transforms.skew}deg)`
          }}
        />
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <Control label="Rotar" value={document.transforms.rotation} min="-180" max="180" step="90" onChange={(value) => update('rotation', Number(value))} suffix="°" />
        <Control label="Corregir inclinación" value={document.transforms.skew} min="-12" max="12" step="0.5" onChange={(value) => update('skew', Number(value))} suffix="°" />
        <Control label="Contraste" value={document.transforms.contrast} min="70" max="180" step="5" onChange={(value) => update('contrast', Number(value))} suffix="%" />
        <Control label="Brillo / sombras" value={document.transforms.brightness} min="70" max="160" step="5" onChange={(value) => update('brightness', Number(value))} suffix="%" />
      </div>

      <div className="mt-5 rounded-lg bg-slate-50 p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <strong className="text-sm text-slate-900">Recorte</strong>
          <div className="flex flex-wrap gap-3">
            <Toggle checked={document.transforms.autoDeskew !== false} onChange={(value) => update('autoDeskew', value)} label="Inclinación auto" />
            <Toggle checked={document.transforms.normalize !== false} onChange={(value) => update('normalize', value)} label="Normalizar" />
            <Toggle checked={document.transforms.denoise !== false} onChange={(value) => update('denoise', value)} label="Limpiar ruido" />
          </div>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {['top', 'right', 'bottom', 'left'].map((side) => (
            <Control
              key={side}
              label={cropLabels[side]}
              value={document.transforms.crop[side]}
              min="0"
              max="45"
              step="1"
              onChange={(value) => updateCrop(side, value)}
              suffix="%"
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function Toggle({ checked, onChange, label }) {
  return (
    <label className="inline-flex items-center gap-2 text-sm text-slate-700">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="h-4 w-4 rounded border-slate-300 text-cyan-700 focus:ring-cyan-600"
      />
      {label}
    </label>
  );
}

function Control({ label, value, min, max, step, onChange, suffix }) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      <span className="flex items-center justify-between gap-3">
        {label}
        <span className="text-slate-500">{value}{suffix}</span>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(event) => onChange(event.target.value)} className="mt-2 w-full accent-cyan-700" />
    </label>
  );
}

const cropLabels = {
  top: 'Arriba',
  right: 'Derecha',
  bottom: 'Abajo',
  left: 'Izquierda'
};
