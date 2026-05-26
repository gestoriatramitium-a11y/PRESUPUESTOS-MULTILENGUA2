import { Loader2, Sparkles } from 'lucide-react';

export default function OCRProcessor({ disabled, processing, onProcess }) {
  return (
    <button
      type="button"
      onClick={onProcess}
      disabled={disabled || processing}
      className="inline-flex items-center justify-center gap-2 rounded-md bg-cyan-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-cyan-800 disabled:cursor-not-allowed disabled:bg-cyan-400"
    >
      {processing ? <Loader2 className="animate-spin" size={17} /> : <Sparkles size={17} />}
      Procesar presupuesto
    </button>
  );
}
