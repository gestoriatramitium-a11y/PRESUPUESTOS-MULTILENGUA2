import { applyLearnedCorrections } from './learningService.js';

const euroLikePattern = /(\d+(?:[,.]\d{1,2})?)\s*(?:eur|euros?|euro|E\b|\u20ac|C\b)/gi;
const numericTokenPattern = /(^|[\s:;,-])([OolISB\d]+(?:[,.][OolISB\d]+)?)(?=$|[\s:;,-])/g;

export function interpretOcrText(rawText) {
  const learnedText = applyLearnedCorrections(rawText);
  return normalizeOcrText(learnedText);
}

export function normalizeOcrText(text) {
  return String(text ?? '')
    .replace(euroLikePattern, '$1\u20ac')
    .replace(numericTokenPattern, (_match, prefix, token) => `${prefix}${repairNumericToken(token)}`)
    .replace(/\b(ud|uds|u)\b/gi, 'unidades')
    .replace(/(\d+(?:[,.]\d+)?)\s*m\b/gi, '$1 metros')
    .replace(/(\d+(?:[,.]\d+)?)\s*cm\b/gi, '$1 centimetros')
    .replace(/\s+\u20ac/g, '\u20ac')
    .replace(/[|]/g, '1')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export function buildFieldConfidence({ concept, measures, quantity, unitPrice, total, hasQuantity, hasMeasure, hasExplicitTotal }) {
  const confidence = {
    concept: concept && concept.length > 2 ? 88 : 35,
    measures: hasMeasure ? 88 : 45,
    quantity: hasQuantity ? 90 : quantity ? 62 : 35,
    unitPrice: unitPrice ? 82 : 30,
    total: total ? (hasExplicitTotal ? 88 : 76) : unitPrice && quantity ? 72 : 30,
    notes: 75
  };

  return {
    fields: confidence,
    overall: Math.round(Object.values(confidence).reduce((sum, value) => sum + value, 0) / Object.values(confidence).length)
  };
}

export function isLowConfidence(fieldConfidence, threshold = 70) {
  return Object.values(fieldConfidence).some((value) => value < threshold);
}

function repairNumericToken(token) {
  return token
    .replace(/[Oo]/g, '0')
    .replace(/[lI]/g, '1')
    .replace(/S/g, '5')
    .replace(/B/g, '8');
}
