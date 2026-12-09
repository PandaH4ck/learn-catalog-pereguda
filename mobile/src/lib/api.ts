import { parseResources } from './catalog';
import type { Resource } from '../types';

export async function loadCatalog(
  url: string,
  studentCode: string,
  timeoutMs = 8000
): Promise<Resource[]> {
  const trimmedCode = studentCode.trim();
  if (!trimmedCode) {
    throw new Error('Введіть код студента для доступу до API.');
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { 'X-Student-Code': trimmedCode },
    });
    if (!response.ok) {
      throw new Error('HTTP ' + response.status);
    }
    const value: unknown = await response.json();
    return parseResources(value);
  } finally {
    clearTimeout(timer);
  }
}
