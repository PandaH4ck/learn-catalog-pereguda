import AsyncStorage from '@react-native-async-storage/async-storage';

export const STORAGE_KEY = 'learn-catalog:local:v3';

export type SavedData = {
  version: 1;
  favorites: Record<number, true>;
  notes: Record<number, string>;
};

export const emptySavedData: SavedData = {
  version: 1,
  favorites: {},
  notes: {},
};

function parsePositiveIntKey(key: string): number | null {
  if (!/^[1-9]\d*$/.test(key)) {
    return null;
  }
  const num = Number(key);
  return Number.isSafeInteger(num) && num > 0 ? num : null;
}

export function parseSaved(value: unknown): SavedData {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error('Очікувався об’єкт збережених даних.');
  }

  const obj = value as Record<string, unknown>;
  if (obj.version !== 1) {
    throw new Error('Непідтримувана версія збережених даних.');
  }

  if (
    typeof obj.favorites !== 'object' ||
    obj.favorites === null ||
    Array.isArray(obj.favorites)
  ) {
    throw new Error('Некоректний словник обраного.');
  }

  if (
    typeof obj.notes !== 'object' ||
    obj.notes === null ||
    Array.isArray(obj.notes)
  ) {
    throw new Error('Некоректний словник приміток.');
  }

  const favorites: Record<number, true> = {};
  for (const [key, val] of Object.entries(
    obj.favorites as Record<string, unknown>
  )) {
    const id = parsePositiveIntKey(key);
    if (id === null || val !== true) {
      throw new Error(`Некоректний запис обраного: ${key}`);
    }
    favorites[id] = true;
  }

  const notes: Record<number, string> = {};
  for (const [key, val] of Object.entries(
    obj.notes as Record<string, unknown>
  )) {
    const id = parsePositiveIntKey(key);
    if (id === null || typeof val !== 'string') {
      throw new Error(`Некоректний запис примітки: ${key}`);
    }
    const trimmed = val.trim();
    if (trimmed.length < 1 || trimmed.length > 120) {
      throw new Error(`Некоректна довжина примітки для id ${key}.`);
    }
    notes[id] = trimmed;
  }

  return { version: 1, favorites, notes };
}

export async function loadSavedData(): Promise<SavedData> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (raw === null) {
    return emptySavedData;
  }
  const parsed: unknown = JSON.parse(raw);
  return parseSaved(parsed);
}

export async function saveSavedData(data: SavedData): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}
