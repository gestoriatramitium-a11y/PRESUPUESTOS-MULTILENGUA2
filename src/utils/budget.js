export const VAT_RATE = 0.21;

export function createEmptyItem(overrides = {}) {
  return {
    id: crypto.randomUUID(),
    concept: '',
    measures: '',
    quantity: 1,
    unitPrice: 0,
    total: 0,
    notes: '',
    source: '',
    detected: {},
    fieldConfidence: {
      concept: 0,
      measures: 0,
      quantity: 0,
      unitPrice: 0,
      total: 0,
      notes: 0
    },
    overallConfidence: 0,
    needsReview: true,
    ...overrides
  };
}

export function createInitialBudget() {
  return {
    company: {
      commercialName: 'Mi Empresa',
      phone: '000 000 000',
      email: 'contacto@miempresa.com'
    },
    client: {
      name: 'Cliente',
      date: new Date().toISOString().slice(0, 10),
      number: generateBudgetNumber()
    },
    language: 'es',
    items: [createEmptyItem()],
    observations: ''
  };
}

export function generateBudgetNumber() {
  const date = new Date();
  const stamp = date.toISOString().slice(0, 10).replaceAll('-', '');
  const suffix = String(Math.floor(Math.random() * 9999)).padStart(4, '0');
  return `P-${stamp}-${suffix}`;
}

export function parseMoney(value) {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  const normalized = String(value ?? '')
    .replace(/[^\d,.-]/g, '')
    .replace(',', '.');
  const parsed = Number.parseFloat(normalized);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function calculateItemTotal(item) {
  const quantity = Number.parseFloat(item.quantity) || 0;
  const unitPrice = parseMoney(item.unitPrice);
  const typedTotal = parseMoney(item.total);
  if (typedTotal > 0 && (!quantity || !unitPrice)) return typedTotal;
  return quantity * unitPrice;
}

export function calculateTotals(items) {
  const subtotal = items.reduce((sum, item) => sum + calculateItemTotal(item), 0);
  const vat = subtotal * VAT_RATE;
  return {
    subtotal,
    vat,
    total: subtotal + vat
  };
}

export function formatCurrency(value) {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR'
  }).format(Number(value) || 0);
}
