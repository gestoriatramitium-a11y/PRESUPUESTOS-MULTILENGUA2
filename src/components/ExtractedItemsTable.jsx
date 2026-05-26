import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { createEmptyItem, formatCurrency } from '../utils/budget.js';

const confidenceFields = new Set(['concept', 'measures', 'quantity', 'unitPrice', 'total', 'notes']);

export default function ExtractedItemsTable({ items, onChange, onFieldCorrection }) {
  function updateItem(id, field, value) {
    onChange(
      items.map((item) => {
        if (item.id !== id) return item;
        const next = { ...item, [field]: value };

        if (field === 'quantity' || field === 'unitPrice') {
          const quantity = Number.parseFloat(field === 'quantity' ? value : next.quantity) || 0;
          const price = Number.parseFloat(field === 'unitPrice' ? value : next.unitPrice) || 0;
          next.total = Number((quantity * price).toFixed(2));
          next.fieldConfidence = { ...next.fieldConfidence, total: 92 };
        }

        if (confidenceFields.has(field)) {
          next.fieldConfidence = {
            ...next.fieldConfidence,
            [field]: 100
          };
          next.overallConfidence = averageConfidence(next.fieldConfidence);
          next.needsReview = Object.values(next.fieldConfidence).some((confidence) => confidence < 70);
        }

        return next;
      })
    );
  }

  function addItem() {
    onChange([...items, createEmptyItem()]);
  }

  function removeItem(id) {
    onChange(items.length > 1 ? items.filter((item) => item.id !== id) : [createEmptyItem()]);
  }

  function moveItem(index, direction) {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    onChange(next);
  }

  function handleBlur(item, field, value) {
    const detectedValue = item.detected?.[field];
    if (detectedValue === undefined) return;
    if (String(detectedValue).trim() === String(value).trim()) return;
    onFieldCorrection?.({ field, from: detectedValue, to: value });
  }

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-panel">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-950">Datos detectados</h2>
          <p className="mt-1 text-sm text-slate-600">Todo es editable. Las lineas dudosas quedan marcadas por confianza.</p>
        </div>
        <button
          type="button"
          onClick={addItem}
          className="inline-flex items-center justify-center gap-2 rounded-md bg-cyan-700 px-3 py-2 text-sm font-semibold text-white transition hover:bg-cyan-800"
        >
          <Plus size={16} />
          Anadir linea
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-[1120px] w-full border-separate border-spacing-0 text-sm">
          <thead>
            <tr className="text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
              <th className="border-b border-slate-200 p-2">Producto / Concepto</th>
              <th className="border-b border-slate-200 p-2">Medidas</th>
              <th className="border-b border-slate-200 p-2">Cantidad</th>
              <th className="border-b border-slate-200 p-2">Precio unitario</th>
              <th className="border-b border-slate-200 p-2">Total</th>
              <th className="border-b border-slate-200 p-2">Origen</th>
              <th className="border-b border-slate-200 p-2">Estado</th>
              <th className="border-b border-slate-200 p-2"></th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, index) => (
              <tr key={item.id} className="align-top">
                <td className="border-b border-slate-100 p-2">
                  <input
                    className="field"
                    value={item.concept}
                    onChange={(event) => updateItem(item.id, 'concept', event.target.value)}
                    onBlur={(event) => handleBlur(item, 'concept', event.target.value)}
                  />
                  <Confidence value={item.fieldConfidence?.concept} />
                </td>
                <td className="border-b border-slate-100 p-2">
                  <input
                    className="field"
                    value={item.measures}
                    onChange={(event) => updateItem(item.id, 'measures', event.target.value)}
                    onBlur={(event) => handleBlur(item, 'measures', event.target.value)}
                  />
                  <Confidence value={item.fieldConfidence?.measures} />
                </td>
                <td className="border-b border-slate-100 p-2">
                  <input
                    className="field w-24"
                    type="number"
                    min="0"
                    step="0.01"
                    value={item.quantity}
                    onChange={(event) => updateItem(item.id, 'quantity', event.target.value)}
                    onBlur={(event) => handleBlur(item, 'quantity', event.target.value)}
                  />
                  <Confidence value={item.fieldConfidence?.quantity} />
                </td>
                <td className="border-b border-slate-100 p-2">
                  <input
                    className="field w-28"
                    type="number"
                    min="0"
                    step="0.01"
                    value={item.unitPrice}
                    onChange={(event) => updateItem(item.id, 'unitPrice', event.target.value)}
                    onBlur={(event) => handleBlur(item, 'unitPrice', event.target.value)}
                  />
                  <Confidence value={item.fieldConfidence?.unitPrice} />
                </td>
                <td className="border-b border-slate-100 p-2">
                  <input
                    className="field w-28"
                    type="number"
                    min="0"
                    step="0.01"
                    value={item.total}
                    onChange={(event) => updateItem(item.id, 'total', event.target.value)}
                    onBlur={(event) => handleBlur(item, 'total', event.target.value)}
                  />
                  <div className="mt-1 text-xs text-slate-500">{formatCurrency(item.total)}</div>
                  <Confidence value={item.fieldConfidence?.total} />
                </td>
                <td className="border-b border-slate-100 p-2">
                  <input className="field w-32" value={item.source} onChange={(event) => updateItem(item.id, 'source', event.target.value)} placeholder="Imagen 1" />
                </td>
                <td className="border-b border-slate-100 p-2">
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
                    <input
                      type="checkbox"
                      checked={item.needsReview}
                      onChange={(event) => updateItem(item.id, 'needsReview', event.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-cyan-700 focus:ring-cyan-600"
                    />
                    Pendiente
                  </label>
                  <div className={`mt-2 inline-flex rounded-md px-2 py-1 text-xs font-semibold ${confidenceTone(item.overallConfidence)}`}>
                    {item.overallConfidence || 0}% global
                  </div>
                  <input
                    className="field mt-2"
                    value={item.notes}
                    onChange={(event) => updateItem(item.id, 'notes', event.target.value)}
                    onBlur={(event) => handleBlur(item, 'notes', event.target.value)}
                    placeholder="Observacion"
                  />
                </td>
                <td className="border-b border-slate-100 p-2">
                  <div className="flex justify-end gap-2">
                    <button type="button" onClick={() => moveItem(index, -1)} title="Subir linea" className="icon-button" disabled={index === 0}>
                      <ArrowUp size={16} />
                    </button>
                    <button type="button" onClick={() => moveItem(index, 1)} title="Bajar linea" className="icon-button" disabled={index === items.length - 1}>
                      <ArrowDown size={16} />
                    </button>
                    <button type="button" onClick={() => removeItem(item.id)} title="Eliminar linea" className="icon-button danger">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function Confidence({ value = 0 }) {
  return <div className={`mt-1 text-xs font-medium ${value < 70 ? 'text-rose-700' : 'text-emerald-700'}`}>{value || 0}% confianza</div>;
}

function confidenceTone(value = 0) {
  if (value < 70) return 'bg-rose-50 text-rose-700';
  if (value < 85) return 'bg-amber-50 text-amber-700';
  return 'bg-emerald-50 text-emerald-700';
}

function averageConfidence(confidenceMap) {
  const values = Object.values(confidenceMap ?? {});
  if (!values.length) return 0;
  return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
}
