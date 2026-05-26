import { createEmptyItem, parseMoney } from '../utils/budget.js';
import { buildFieldConfidence, interpretOcrText, isLowConfidence } from './contextInterpreterService.js';

const currency = '\\u20ac';
const moneyPattern = new RegExp(`(?:precio|unitario|ud\\.?|unidad|total)?\\s*[:=]?\\s*(\\d+(?:[,.]\\d{1,2})?)\\s*(?:${currency}|eur)?`, 'i');
const explicitTotalPattern = new RegExp(`(?:total|importe)\\s*[:=]?\\s*(\\d+(?:[,.]\\d{1,2})?)\\s*(?:${currency}|eur)?`, 'i');
const quantityPattern = /(\d+(?:[,.]\d+)?)\s*(unidades|uds?|ud|metros?|centimetros|cm|m2|m\u00b2|ml|kg|litros?|l)\b/i;
const measurePattern = /(\d+(?:[,.]\d+)?\s*x\s*\d+(?:[,.]\d+)?(?:\s*x\s*\d+(?:[,.]\d+)?)?\s*(?:cm|mm|m)?|\d+(?:[,.]\d+)?\s*(?:metros?|centimetros|m|cm|mm|m2|m\u00b2|ml)\b)/i;

export function extractBudgetData(transcription) {
  const interpretedText = interpretOcrText(transcription);
  const lines = buildSourceAwareLines(interpretedText);

  const items = [];
  const observations = [];

  lines.forEach(({ text: line, source }) => {
    const hasMoney = new RegExp(`\\d+(?:[,.]\\d{1,2})?\\s*(?:${currency}|eur)|precio|total|importe`, 'i').test(line);
    const hasQuantityOrMeasure = quantityPattern.test(line) || measurePattern.test(line);

    if (!hasMoney && !hasQuantityOrMeasure) {
      observations.push(source ? `${line} (${source})` : line);
      return;
    }

    const quantityMatch = line.match(quantityPattern);
    const measureMatch = line.match(measurePattern);
    const totalMatch = line.match(explicitTotalPattern);
    const allMoney = [...line.matchAll(new RegExp(`(\\d+(?:[,.]\\d{1,2})?)\\s*(?:${currency}|eur)`, 'gi'))].map((match) => parseMoney(match[1]));
    const moneyMatch = line.match(moneyPattern);

    const quantity = quantityMatch ? parseMoney(quantityMatch[1]) : 1;
    const measures = normalizeMeasure(measureMatch?.[1] ?? quantityMatch?.[0] ?? '');
    const total = totalMatch ? parseMoney(totalMatch[1]) : allMoney.at(-1) || 0;
    const unitPrice = inferUnitPrice({
      line,
      quantity,
      total,
      allMoney,
      moneyMatch
    });
    const calculatedTotal = Number((total || quantity * unitPrice).toFixed(2));
    const concept = cleanConcept(line, [quantityMatch?.[0], measureMatch?.[0], totalMatch?.[0]]);
    const confidence = buildFieldConfidence({
      concept,
      measures,
      quantity,
      unitPrice,
      total: calculatedTotal,
      hasQuantity: Boolean(quantityMatch),
      hasMeasure: Boolean(measureMatch),
      hasExplicitTotal: Boolean(totalMatch)
    });
    const needsReview = isLowConfidence(confidence.fields) || !concept || !unitPrice;

    items.push(
      createEmptyItem({
        concept: concept || line,
        measures,
        quantity,
        unitPrice: Number(unitPrice.toFixed(2)),
        total: calculatedTotal,
        notes: needsReview ? 'Pendiente de revisar' : '',
        source,
        detected: {
          concept: concept || line,
          measures,
          quantity,
          unitPrice: Number(unitPrice.toFixed(2)),
          total: calculatedTotal
        },
        fieldConfidence: confidence.fields,
        overallConfidence: confidence.overall,
        needsReview
      })
    );
  });

  return {
    items: items.length ? items : [createEmptyItem({ concept: 'Pendiente de revisar' })],
    observations: observations.join('\n')
  };
}

function buildSourceAwareLines(transcription) {
  const rawLines = transcription
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const lines = [];
  let source = '';

  rawLines.forEach((line) => {
    const sourceMatch = line.match(/^\[(.+)]$/);
    if (sourceMatch) {
      source = sourceMatch[1];
      return;
    }

    const previous = lines.at(-1);
    const previousLooksIncomplete = previous && !new RegExp(`\\d+(?:[,.]\\d{1,2})?\\s*(?:${currency}|eur)|total|importe`, 'i').test(previous.text);
    const currentCompletesItem = new RegExp(`\\d+(?:[,.]\\d{1,2})?\\s*(?:${currency}|eur)|precio|total|importe|\\d+\\s*(uds?|unidades|metros?)`, 'i').test(line);
    if (previousLooksIncomplete && currentCompletesItem) {
      previous.text = `${previous.text} ${line}`;
      previous.source = joinSources(previous.source, source);
      return;
    }

    lines.push({ text: line, source });
  });

  return lines;
}

function inferUnitPrice({ line, quantity, total, allMoney, moneyMatch }) {
  const priceLabelMatch = line.match(new RegExp(`(?:precio|unitario|ud\\.?|unidad)\\s*[:=]?\\s*(\\d+(?:[,.]\\d{1,2})?)\\s*(?:${currency}|eur)?`, 'i'));
  if (priceLabelMatch) return parseMoney(priceLabelMatch[1]);
  if (allMoney.length > 1) return allMoney[0];
  if (moneyMatch?.[1] && !/total|importe/i.test(moneyMatch[0])) return parseMoney(moneyMatch[1]);
  if (total && quantity) return total / quantity;
  return 0;
}

function normalizeMeasure(value) {
  return String(value ?? '')
    .replace(/\buds?\b/gi, 'unidades')
    .replace(/\bud\b/gi, 'unidad')
    .replace(/\bm\b/gi, 'metros')
    .replace(/\bcm\b/gi, 'centimetros')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanConcept(line, fragments) {
  let concept = line;
  fragments.filter(Boolean).forEach((fragment) => {
    concept = concept.replace(fragment, ' ');
  });
  concept = concept
    .replace(new RegExp(`(?:precio|unitario|unidad|ud\\.?|total|importe)\\s*[:=]?\\s*\\d+(?:[,.]\\d{1,2})?\\s*(?:${currency}|eur)?`, 'gi'), ' ')
    .replace(new RegExp(`\\d+(?:[,.]\\d{1,2})?\\s*(?:${currency}|eur)`, 'gi'), ' ')
    .replace(/\s{2,}/g, ' ')
    .replace(/[-:;,.]+$/g, '')
    .trim();
  return concept;
}

function joinSources(first, second) {
  if (!first) return second;
  if (!second || first === second || first.includes(second)) return first;
  return `${first} + ${second}`;
}
