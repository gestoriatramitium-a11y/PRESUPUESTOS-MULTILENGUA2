import { createWorker } from 'tesseract.js';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.mjs?url';
import { applyImageTransforms } from './imageTransformService.js';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export async function transcribeDocuments(documents, onProgress) {
  const worker = await createWorker('spa', 1, {
    logger: (message) => {
      if (message.status === 'recognizing text') {
        onProgress?.(Math.round((message.progress || 0) * 100));
      }
    }
  });

  try {
    const chunks = [];
    for (const [index, document] of documents.entries()) {
      const preparedImage = await applyImageTransforms(document.sourceUrl, document.transforms, { forOcr: true });
      onProgress?.(documents.length > 1 ? Math.round((index / documents.length) * 100) : 0);
      const result = await worker.recognize(preparedImage);
      chunks.push(`[${document.originLabel}]\n${result.data.text.trim()}`);
    }
    return chunks.filter(Boolean).join('\n\n');
  } finally {
    await worker.terminate();
  }
}

export async function createDocumentsFromFiles(files, startIndex = 0) {
  const documents = [];

  for (const file of files) {
    if (file.type === 'application/pdf') {
      documents.push(...(await renderPdfPages(file, startIndex + documents.length)));
    } else {
      const sourceUrl = await fileToDataUrl(file);
      documents.push(createDocument({
        sourceUrl,
        fileName: file.name,
        originLabel: `Imagen ${startIndex + documents.length + 1}`
      }));
    }
  }

  return documents;
}

async function renderPdfPages(file, startIndex) {
  const buffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
  const pages = [];

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const viewport = page.getViewport({ scale: 2 });
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    await page.render({ canvasContext: context, viewport }).promise;
    pages.push(
      createDocument({
        sourceUrl: canvas.toDataURL('image/png'),
        fileName: file.name,
        originLabel: `${file.name} pagina ${pageNumber}`,
        orderHint: startIndex + pageNumber
      })
    );
  }

  return pages;
}

function createDocument({ sourceUrl, fileName, originLabel, orderHint = 0 }) {
  return {
    id: crypto.randomUUID(),
    sourceUrl,
    fileName,
    originLabel,
    orderHint,
    transforms: {
      rotation: 0,
      skew: 0,
      contrast: 110,
      brightness: 104,
      denoise: true,
      autoDeskew: true,
      normalize: true,
      crop: { top: 0, right: 0, bottom: 0, left: 0 }
    }
  };
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
