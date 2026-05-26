const dictionary = {
  esToEn: {
    ventana: 'window',
    aluminio: 'aluminium',
    puerta: 'door',
    cristal: 'glass',
    persiana: 'shutter',
    mano: 'labour',
    obra: 'work',
    montaje: 'installation',
    instalacion: 'installation',
    transporte: 'transport',
    pintura: 'painting',
    madera: 'wood',
    hierro: 'iron',
    blanco: 'white',
    negro: 'black',
    observaciones: 'notes',
    revisar: 'review',
    pendiente: 'pending'
  },
  enToEs: {
    window: 'ventana',
    aluminium: 'aluminio',
    aluminum: 'aluminio',
    door: 'puerta',
    glass: 'cristal',
    shutter: 'persiana',
    labour: 'mano de obra',
    labor: 'mano de obra',
    work: 'obra',
    installation: 'instalación',
    transport: 'transporte',
    painting: 'pintura',
    wood: 'madera',
    iron: 'hierro',
    white: 'blanco',
    black: 'negro',
    notes: 'observaciones',
    review: 'revisar',
    pending: 'pendiente'
  }
};

const protectedPattern = /(\d+(?:[,.]\d+)?\s*(?:€|eur|usd|uds?|unidades|metros?|m2|m²|ml|kg|l|cm|mm|x\s*\d+)?|\d+\s*x\s*\d+(?:\s*x\s*\d+)?)/gi;

export function translateText(text, direction) {
  if (!text) return '';
  const protectedValues = [];
  const safeText = text.replace(protectedPattern, (match) => {
    const token = `__KEEP_${protectedValues.length}__`;
    protectedValues.push(match);
    return token;
  });

  const activeDictionary = direction === 'en-es' ? dictionary.enToEs : dictionary.esToEn;
  const translated = safeText.replace(/\b[\p{L}]+\b/gu, (word) => matchCase(word, activeDictionary[normalize(word)] ?? word));

  return protectedValues.reduce((result, value, index) => result.replace(`__KEEP_${index}__`, value), translated);
}

export function translateBudgetContent(budget, direction) {
  return {
    ...budget,
    language: direction === 'en-es' ? 'es' : 'en',
    items: budget.items.map((item) => ({
      ...item,
      concept: translateText(item.concept, direction),
      notes: translateText(item.notes, direction)
    })),
    observations: translateText(budget.observations, direction)
  };
}

function normalize(value) {
  return value
    .toLocaleLowerCase('es-ES')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function matchCase(original, translated) {
  if (!translated || original === original.toLocaleLowerCase('es-ES')) return translated;
  return translated.charAt(0).toLocaleUpperCase('es-ES') + translated.slice(1);
}
