import type { CommentItem, Post, User } from '@/js/types.ts';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function isUser(value: unknown): value is User {
  if (!isRecord(value)) return false;
  return (
    typeof value['id'] === 'number' &&
    typeof value['name'] === 'string' &&
    typeof value['username'] === 'string' &&
    typeof value['email'] === 'string'
  );
}

export function isPost(value: unknown): value is Post {
  if (!isRecord(value)) return false;
  return (
    typeof value['id'] === 'number' &&
    typeof value['userId'] === 'number' &&
    typeof value['title'] === 'string' &&
    typeof value['body'] === 'string'
  );
}

export function isComment(value: unknown): value is CommentItem {
  if (!isRecord(value)) return false;
  return (
    typeof value['id'] === 'number' &&
    typeof value['postId'] === 'number' &&
    typeof value['name'] === 'string' &&
    typeof value['email'] === 'string' &&
    typeof value['body'] === 'string'
  );
}

/**
 * Узагальнений захисник типу для масиву сутностей (Array.isArray + every)
 */
export function isArrayOf<T>(
  value: unknown,
  itemGuard: (item: unknown) => item is T,
): value is T[] {
  return Array.isArray(value) && value.every(itemGuard);
}

export const isUserList = (value: unknown): value is User[] => isArrayOf(value, isUser);
export const isPostList = (value: unknown): value is Post[] => isArrayOf(value, isPost);
export const isCommentList = (value: unknown): value is CommentItem[] =>
  isArrayOf(value, isComment);
