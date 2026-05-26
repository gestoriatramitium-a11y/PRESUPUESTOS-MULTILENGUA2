import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { calculateTotals, formatCurrency } from '../utils/budget.js';

export function downloadTextFile(filename, text) {
  const blob = new Blob([text || ''], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function exportBudgetPdf(budget) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const totals = calculateTotals(budget.items);
  const labels = budget.language === 'en' ? englishLabels : spanishLabels;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text(labels.title, 14, 20);

  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text(`${labels.company}: ${budget.company.commercialName}`, 14, 34);
  doc.text(`${labels.phone}: ${budget.company.phone}`, 14, 41);
  doc.text(`Email: ${budget.company.email}`, 14, 48);
  doc.text(`${labels.client}: ${budget.client.name}`, 120, 34);
  doc.text(`${labels.date}: ${formatDate(budget.client.date)}`, 120, 41);
  doc.text(`${labels.number}: ${budget.client.number}`, 120, 48);

  autoTable(doc, {
    startY: 60,
    head: [[labels.concept, labels.measures, labels.quantity, labels.unitPrice, labels.total]],
    body: budget.items.map((item) => [
      item.concept,
      item.measures,
      String(item.quantity),
      formatCurrency(item.unitPrice),
      formatCurrency(item.total)
    ]),
    styles: { fontSize: 9, cellPadding: 3 },
    headStyles: { fillColor: [21, 94, 117] }
  });

  const y = doc.lastAutoTable.finalY + 10;
  doc.text(`${labels.subtotal}: ${formatCurrency(totals.subtotal)}`, 145, y);
  doc.text(`${labels.vat}: ${formatCurrency(totals.vat)}`, 145, y + 7);
  doc.setFont('helvetica', 'bold');
  doc.text(`${labels.finalTotal}: ${formatCurrency(totals.total)}`, 145, y + 14);

  doc.setFont('helvetica', 'normal');
  doc.text(`${labels.observations}:`, 14, y + 28);
  doc.text(doc.splitTextToSize(budget.observations || labels.noObservations, 180), 14, y + 36);

  doc.save(`${budget.client.number || 'presupuesto'}.pdf`);
}

function formatDate(value) {
  if (!value) return '';
  return new Intl.DateTimeFormat('es-ES').format(new Date(value));
}

const spanishLabels = {
  title: 'PRESUPUESTO',
  company: 'Empresa',
  phone: 'Telefono',
  client: 'Cliente',
  date: 'Fecha',
  number: 'No presupuesto',
  concept: 'Producto / Concepto',
  measures: 'Medidas',
  quantity: 'Cantidad',
  unitPrice: 'Precio unitario',
  total: 'Total',
  subtotal: 'Subtotal',
  vat: 'IVA',
  finalTotal: 'Total final',
  observations: 'Observaciones',
  noObservations: 'Sin observaciones'
};

const englishLabels = {
  title: 'QUOTE',
  company: 'Company',
  phone: 'Phone',
  client: 'Client',
  date: 'Date',
  number: 'Quote no.',
  concept: 'Product / Concept',
  measures: 'Measures',
  quantity: 'Quantity',
  unitPrice: 'Unit price',
  total: 'Total',
  subtotal: 'Subtotal',
  vat: 'VAT',
  finalTotal: 'Final total',
  observations: 'Notes',
  noObservations: 'No notes'
};
