/**
 * Per-browser course visibility preferences.
 *
 * Each visitor's "my courses" list is independent: it lives only in this
 * browser profile's localStorage, is never sent anywhere, and is never keyed
 * to an account. Two people using two browser profiles (or two devices) keep
 * entirely separate lists.
 */

export const HIDDEN_COURSES_KEY = 'scholarlab-hidden-courses';
const CHANGE_EVENT = 'scholarlab:courses-changed';

function storage(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
}

/** Course ids the visitor has chosen not to show. */
export function readHiddenCourses(): string[] {
  const store = storage();
  if (!store) return [];
  try {
    const parsed: unknown = JSON.parse(store.getItem(HIDDEN_COURSES_KEY) ?? '[]');
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((value): value is string => typeof value === 'string');
  } catch {
    return [];
  }
}

export function writeHiddenCourses(ids: string[]): string[] {
  const unique = Array.from(new Set(ids));
  const store = storage();
  if (store) {
    try {
      store.setItem(HIDDEN_COURSES_KEY, JSON.stringify(unique));
    } catch {
      /* storage full or blocked — preferences stay in memory for this page */
    }
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(CHANGE_EVENT));
  }
  return unique;
}

export function toggleCourseVisibility(id: string): string[] {
  const hidden = readHiddenCourses();
  return writeHiddenCourses(
    hidden.includes(id) ? hidden.filter((item) => item !== id) : [...hidden, id]
  );
}

export function showAllCourses(): string[] {
  return writeHiddenCourses([]);
}

/** Subscribe to preference changes, including edits made in another tab. */
export function onCoursePrefsChange(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const onLocal = () => listener();
  const onStorage = (event: StorageEvent) => {
    if (event.key === HIDDEN_COURSES_KEY) listener();
  };
  window.addEventListener(CHANGE_EVENT, onLocal);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onLocal);
    window.removeEventListener('storage', onStorage);
  };
}
