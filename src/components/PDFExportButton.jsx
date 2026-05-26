import { FileDown } from 'lucide-react';
import { exportBudgetPdf } from '../services/exportService.js';

export default function PDFExportButton({ budget }) {
  return (
    <button
      type="button"
      onClick={() => exportBudgetPdf(budget)}
      className="inline-flex items-center justify-center gap-2 rounded-md bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800"
    >
      <FileDown size={17} />
      Exportar PDF
    </button>
  );
}
