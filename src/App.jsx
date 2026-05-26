import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, RefreshCw, Sparkles } from 'lucide-react';
import FileUploader from './components/FileUploader.jsx';
import CameraScanner from './components/CameraScanner.jsx';
import FilePreviewList from './components/FilePreviewList.jsx';
import ImageEditor from './components/ImageEditor.jsx';
import OCRProcessor from './components/OCRProcessor.jsx';
import TranscriptionEditor from './components/TranscriptionEditor.jsx';
import ExtractedItemsTable from './components/ExtractedItemsTable.jsx';
import TranslationPanel from './components/TranslationPanel.jsx';
import BudgetTemplate from './components/BudgetTemplate.jsx';
import PDFExportButton from './components/PDFExportButton.jsx';
import { createDocumentsFromFiles, transcribeDocuments } from './services/ocrService.js';
import { extractBudgetData } from './services/extractionService.js';
import { downloadTextFile } from './services/exportService.js';
import { clearSavedState, loadSavedState, saveState } from './services/storageService.js';
import { translateBudgetContent, translateText } from './services/translationService.js';
import { countLearnedCorrections, rememberCorrection } from './services/learningService.js';
import { createInitialBudget } from './utils/budget.js';

export default function App() {
  const savedState = useMemo(() => loadSavedState(), []);
  const [documents, setDocuments] = useState(savedState?.documents ?? []);
  const [selectedDocumentId, setSelectedDocumentId] = useState(savedState?.documents?.[0]?.id ?? '');
  const [transcription, setTranscription] = useState(savedState?.transcription ?? '');
  const [budget, setBudget] = useState(savedState?.budget ?? createInitialBudget());
  const [ocrProgress, setOcrProgress] = useState(0);
  const [status, setStatus] = useState({ type: 'idle', message: '' });

  useEffect(() => {
    saveState({ documents, transcription, budget });
  }, [documents, transcription, budget]);

  async function handleFilesAdded(files) {
    const validFiles = files.filter((file) => file.type.startsWith('image/') || file.type === 'application/pdf');
    if (!validFiles.length) return;

    setStatus({ type: 'processing', message: 'Preparando miniaturas y páginas...' });
    try {
      const nextDocuments = await createDocumentsFromFiles(validFiles, documents.length);
      setDocuments((current) => [...current, ...nextDocuments]);
      setSelectedDocumentId((current) => current || nextDocuments[0]?.id || '');
      setStatus({ type: 'success', message: 'Documentos añadidos. Ajusta imagen, orden y recorte antes de procesar.' });
    } catch (error) {
      setStatus({ type: 'error', message: `No se pudieron preparar los archivos. ${error.message || ''}` });
    } finally {
      setOcrProgress(0);
    }
  }

  function handleReset() {
    setDocuments([]);
    setSelectedDocumentId('');
    setTranscription('');
    setBudget(createInitialBudget());
    setStatus({ type: 'idle', message: '' });
    setOcrProgress(0);
    clearSavedState();
  }

  async function processBudget() {
    if (!documents.length && !transcription.trim()) {
      setStatus({ type: 'error', message: 'Sube documentos o pega una transcripción para empezar.' });
      return;
    }

    setStatus({
      type: 'processing',
      message: documents.length ? 'Transcribiendo todos los documentos en orden...' : 'Estructurando la transcripción...'
    });

    try {
      const text = documents.length ? await transcribeDocuments(documents, setOcrProgress) : transcription;
      const normalizedText = text || transcription;
      const extracted = extractBudgetData(normalizedText);

      setTranscription(normalizedText);
      setBudget((current) => ({
        ...current,
        items: extracted.items,
        observations: mergeObservations(current.observations, extracted.observations)
      }));
      setStatus({ type: 'success', message: 'Presupuesto procesado. Revisa los campos marcados como pendientes.' });
    } catch (error) {
      setStatus({
        type: 'error',
        message: `No se pudo procesar el presupuesto. ${error.message || 'Prueba con otra imagen o escribe la transcripción manualmente.'}`
      });
    } finally {
      setOcrProgress(0);
    }
  }

  function moveDocument(index, direction) {
    const target = index + direction;
    if (target < 0 || target >= documents.length) return;
    const next = [...documents];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    setDocuments(next);
  }

  function removeDocument(id) {
    const next = documents.filter((document) => document.id !== id);
    setDocuments(next);
    setSelectedDocumentId((current) => (current === id ? next[0]?.id || '' : current));
  }

  function updateDocumentTransforms(id, transforms) {
    setDocuments((current) => current.map((document) => (document.id === id ? { ...document, transforms } : document)));
  }

  function updateItems(items) {
    setBudget((current) => ({ ...current, items }));
  }

  function changeBudgetLanguage(language) {
    setBudget((current) => ({ ...current, language }));
  }

  function translateAll(direction) {
    setTranscription((current) => translateText(current, direction));
    setBudget((current) => translateBudgetContent(current, direction));
    setStatus({ type: 'success', message: direction === 'es-en' ? 'Textos traducidos a inglés.' : 'Textos traducidos a español.' });
  }

  function handleFieldCorrection(correction) {
    rememberCorrection(correction);
    setStatus({
      type: 'success',
      message: `Correccion guardada. Memoria local: ${countLearnedCorrections()} reglas.`
    });
  }

  const selectedDocument = documents.find((document) => document.id === selectedDocumentId);
  const isProcessing = status.type === 'processing';

  return (
    <main className="min-h-screen bg-[#f6f8fb]">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-4 rounded-lg border border-slate-200 bg-white p-5 shadow-panel lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-md bg-cyan-50 px-3 py-1 text-sm font-medium text-cyan-800">
              <Sparkles size={16} />
              OCR preparado para presupuestos manuscritos
            </div>
            <h1 className="mt-3 text-3xl font-bold tracking-normal text-slate-950 sm:text-4xl">
              Generador de presupuestos desde escritura manual
            </h1>
            <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600">
              Sube varias fotos o PDFs, mejora las imágenes, revisa la transcripción y ajusta los datos detectados antes de exportar.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <OCRProcessor disabled={!documents.length && !transcription.trim()} processing={isProcessing} onProcess={processBudget} />
            <PDFExportButton budget={budget} />
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <RefreshCw size={17} />
              Reiniciar
            </button>
          </div>
        </header>

        <StatusMessage status={status} progress={ocrProgress} />

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <FileUploader onFilesAdded={handleFilesAdded} />
          <CameraScanner onFilesAdded={handleFilesAdded} />
        </div>

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
          <FilePreviewList
            documents={documents}
            selectedId={selectedDocumentId}
            onSelect={setSelectedDocumentId}
            onMove={moveDocument}
            onRemove={removeDocument}
          />
          <ImageEditor document={selectedDocument} onChange={updateDocumentTransforms} />
        </div>

        <TranscriptionEditor value={transcription} onChange={setTranscription} onDownload={() => downloadTextFile('transcripcion-presupuesto.txt', transcription)} />
        <ExtractedItemsTable items={budget.items} onChange={updateItems} onFieldCorrection={handleFieldCorrection} />
        <TranslationPanel language={budget.language} onLanguageChange={changeBudgetLanguage} onTranslate={translateAll} />
        <BudgetTemplate budget={budget} onBudgetChange={setBudget} />
      </div>
    </main>
  );
}

function StatusMessage({ status, progress }) {
  if (status.type === 'idle') return null;

  const isError = status.type === 'error';
  const isSuccess = status.type === 'success';

  return (
    <div
      className={`rounded-lg border p-4 text-sm ${
        isError
          ? 'border-rose-200 bg-rose-50 text-rose-800'
          : isSuccess
            ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
            : 'border-cyan-200 bg-cyan-50 text-cyan-900'
      }`}
    >
      <div className="flex items-center gap-2 font-medium">
        {isError ? <AlertCircle size={18} /> : isSuccess ? <CheckCircle2 size={18} /> : <Loader2 className="animate-spin" size={18} />}
        {status.message}
      </div>
      {status.type === 'processing' ? (
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-white">
          <div className="h-full rounded-full bg-cyan-700 transition-all" style={{ width: `${progress}%` }} />
        </div>
      ) : null}
    </div>
  );
}

function mergeObservations(existing, detected) {
  const cleanExisting = existing?.trim();
  const cleanDetected = detected?.trim();
  if (cleanExisting && cleanDetected && !cleanExisting.includes(cleanDetected)) {
    return `${cleanExisting}\n${cleanDetected}`;
  }
  return cleanExisting || cleanDetected || '';
}
