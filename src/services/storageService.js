const STORAGE_KEY = 'handwritten-budget-ocr-state';

export function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (_error) {
    return null;
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (_error) {
    // localStorage can fail in private windows; the app still works without persistence.
  }
}

export function clearSavedState() {
  localStorage.removeItem(STORAGE_KEY);
}
