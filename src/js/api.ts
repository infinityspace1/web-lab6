import type { ApiError, Result } from '@/js/types.ts';
import { fail, ok } from '@/js/types.ts';

/**
 * Узагальнена обгортка над fetch для Варіанту 2.
 * Приймає URL та власний захисник типу guard (предикат is).
 * Повертає Promise<Result<T, ApiError>>.
 */
export async function getJson<T>(
  url: string,
  guard: (value: unknown) => value is T,
  init?: RequestInit,
): Promise<Result<T, ApiError>> {
  try {
    const response = await fetch(url, init);
    if (!response.ok) {
      return fail({
        kind: 'http',
        status: response.status,
        message: `Помилка HTTP ${response.status} під час запиту до ${url}`,
      });
    }

    const body: unknown = await response.json();
    if (!guard(body)) {
      return fail({
        kind: 'validation',
        message: 'Неочікувана структура відповіді сервера',
      });
    }

    return ok(body);
  } catch (err: unknown) {
    return fail({
      kind: 'network',
      message: err instanceof Error ? err.message : String(err),
    });
  }
}
