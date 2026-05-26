const LEARNING_KEY = 'handwritten-budget-ocr-learning';

export function loadLearningMemory() {
  try {
    const raw = localStorage.getItem(LEARNING_KEY);
    return raw ? JSON.parse(raw) : { corrections: [] };
  } catch (_error) {
    return { corrections: [] };
  }
}

export function rememberCorrection({ field, from, to }) {
  const cleanFrom = normalizeValue(from);
  const cleanTo = normalizeValue(to);
  if (!field || !cleanFrom || !cleanTo || cleanFrom === cleanTo) return;

  const memory = loadLearningMemory();
  const existing = memory.corrections.find((entry) => entry.field === field && entry.from === cleanFrom);

  if (existing) {
    existing.to = cleanTo;
    existing.count += 1;
    existing.updatedAt = new Date().toISOString();
  } else {
    memory.corrections.push({
      field,
      from: cleanFrom,
      to: cleanTo,
      count: 1,
      updatedAt: new Date().toISOString()
    });
  }

  memory.corrections = memory.corrections
    .sort((a, b) => b.count - a.count)
    .slice(0, 200);

  localStorage.setItem(LEARNING_KEY, JSON.stringify(memory));
}

export function applyLearnedCorrections(text) {
  const memory = loadLearningMemory();
  return memory.corrections.reduce((result, correction) => {
    if (!correction.from || !correction.to) return result;
    const pattern = new RegExp(escapeRegExp(correction.from), 'gi');
    return result.replace(pattern, correction.to);
  }, text);
}

export function countLearnedCorrections() {
  return loadLearningMemory().corrections.length;
}

function normalizeValue(value) {
  return String(value ?? '').trim().replace(/\s+/g, ' ');
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
