import { formatCurrency, calculateTotals } from '../utils/budget.js';

export default function BudgetTemplate({ budget, onBudgetChange }) {
  const totals = calculateTotals(budget.items);
  const labels = budget.language === 'en' ? englishLabels : spanishLabels;

  function updateSection(section, field, value) {
    onBudgetChange({
      ...budget,
      [section]: {
        ...budget[section],
        [field]: value
      }
    });
  }

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-panel">
      <h2 className="text-lg font-semibold text-slate-950">{labels.generated}</h2>

      <div className="mt-5 rounded-lg border border-slate-200 p-5">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div>
            <h3 className="text-2xl font-bold tracking-normal text-slate-950">{labels.title}</h3>
            <div className="mt-4 grid gap-2 text-sm">
              <strong>{labels.company}:</strong>
              <input className="field max-w-sm" value={budget.company.commercialName} onChange={(event) => updateSection('company', 'commercialName', event.target.value)} aria-label="Nombre comercial" />
              <input className="field max-w-sm" value={budget.company.phone} onChange={(event) => updateSection('company', 'phone', event.target.value)} aria-label="Teléfono" />
              <input className="field max-w-sm" value={budget.company.email} onChange={(event) => updateSection('company', 'email', event.target.value)} aria-label="Email" />
            </div>
          </div>

          <div className="grid min-w-[240px] gap-2 text-sm">
            <strong>{labels.client}:</strong>
            <input className="field" value={budget.client.name} onChange={(event) => updateSection('client', 'name', event.target.value)} aria-label="Nombre de cliente" />
            <input className="field" type="date" value={budget.client.date} onChange={(event) => updateSection('client', 'date', event.target.value)} aria-label="Fecha" />
            <input className="field" value={budget.client.number} onChange={(event) => updateSection('client', 'number', event.target.value)} aria-label="Número de presupuesto" />
          </div>
        </div>

        <div className="mt-6 overflow-x-auto">
          <table className="min-w-[760px] w-full border-collapse text-sm">
            <thead>
              <tr className="bg-slate-100 text-left text-slate-700">
                <th className="border border-slate-200 p-2">{labels.concept}</th>
                <th className="border border-slate-200 p-2">{labels.measures}</th>
                <th className="border border-slate-200 p-2">{labels.quantity}</th>
                <th className="border border-slate-200 p-2">{labels.unitPrice}</th>
                <th className="border border-slate-200 p-2">{labels.total}</th>
              </tr>
            </thead>
            <tbody>
              {budget.items.map((item) => (
                <tr key={item.id}>
                  <td className="border border-slate-200 p-2">{item.concept || labels.pending}</td>
                  <td className="border border-slate-200 p-2">{item.measures}</td>
                  <td className="border border-slate-200 p-2">{item.quantity}</td>
                  <td className="border border-slate-200 p-2">{formatCurrency(item.unitPrice)}</td>
                  <td className="border border-slate-200 p-2">{formatCurrency(item.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-5 ml-auto grid max-w-xs gap-2 text-sm">
          <div className="flex justify-between gap-4">
            <span>{labels.subtotal}:</span>
            <strong>{formatCurrency(totals.subtotal)}</strong>
          </div>
          <div className="flex justify-between gap-4">
            <span>{labels.vat}:</span>
            <strong>{formatCurrency(totals.vat)}</strong>
          </div>
          <div className="flex justify-between gap-4 border-t border-slate-200 pt-2 text-base">
            <span>{labels.finalTotal}:</span>
            <strong>{formatCurrency(totals.total)}</strong>
          </div>
        </div>

        <label className="mt-6 block text-sm font-semibold text-slate-900" htmlFor="observations">
          {labels.observations}:
        </label>
        <textarea
          id="observations"
          className="mt-2 w-full rounded-md border border-slate-300 p-3 text-sm outline-none transition focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100"
          rows={4}
          value={budget.observations}
          onChange={(event) => onBudgetChange({ ...budget, observations: event.target.value })}
          placeholder={labels.observationsPlaceholder}
        />
      </div>
    </section>
  );
}

const spanishLabels = {
  generated: 'Presupuesto generado',
  title: 'PRESUPUESTO',
  company: 'Empresa',
  client: 'Cliente',
  concept: 'Producto / Concepto',
  measures: 'Medidas',
  quantity: 'Cantidad',
  unitPrice: 'Precio unitario',
  total: 'Total',
  subtotal: 'Subtotal',
  vat: 'IVA',
  finalTotal: 'Total final',
  observations: 'Observaciones',
  observationsPlaceholder: 'Texto adicional detectado o introducido por el usuario',
  pending: 'Pendiente de revisar'
};

const englishLabels = {
  generated: 'Generated quote',
  title: 'QUOTE',
  company: 'Company',
  client: 'Client',
  concept: 'Product / Concept',
  measures: 'Measures',
  quantity: 'Quantity',
  unitPrice: 'Unit price',
  total: 'Total',
  subtotal: 'Subtotal',
  vat: 'VAT',
  finalTotal: 'Final total',
  observations: 'Notes',
  observationsPlaceholder: 'Additional detected or manually entered text',
  pending: 'Pending review'
};
