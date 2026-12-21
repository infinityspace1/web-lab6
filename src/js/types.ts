export interface User {
  readonly id: number;
  name: string;
  username: string;
  email: string;
  phone?: string;
  website?: string;
  company?: {
    name: string;
  };
}

export interface Post {
  readonly id: number;
  readonly userId: number;
  title: string;
  body: string;
  tags?: readonly string[];
}

export interface CommentItem {
  readonly id: number;
  readonly postId: number;
  name: string;
  email: string;
  body: string;
}

export interface ApiError {
  readonly kind: 'http' | 'network' | 'validation';
  readonly message: string;
  readonly status?: number;
}

/**
 * Узагальнений результат операції (дискриміноване об'єднання)
 */
export type Result<T, E = ApiError> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: E };

/**
 * Дискриміноване об'єднання станів інтерфейсу
 */
export type RequestState<T> =
  | { readonly status: 'idle' }
  | { readonly status: 'loading' }
  | { readonly status: 'ready'; readonly data: T }
  | { readonly status: 'error'; readonly error: ApiError };

/**
 * Похідні типи на основі утилітарних типів TypeScript
 */
export type PostDraft = Omit<Post, 'id'>;
export type PostPatch = Partial<PostDraft>;
export type PostCardView = Pick<Post, 'id' | 'title' | 'userId'>;
export type UserDictionary = Record<number, User>;
export type ReadonlyPost = Readonly<Post>;

export function ok<T>(value: T): Result<T, never> {
  return { ok: true, value };
}

export function fail<E>(error: E): Result<never, E> {
  return { ok: false, error };
}
