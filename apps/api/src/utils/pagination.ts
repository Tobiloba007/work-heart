import type { Model } from 'mongoose';

export interface CursorPage<T> {
  items: T[];
  nextCursor: string | null;
}

export function encodeCursor(value: { createdAt?: Date | string; id: string }): string {
  const createdAt = value.createdAt ? new Date(value.createdAt).toISOString() : '';
  return Buffer.from(JSON.stringify({ c: createdAt, i: value.id })).toString('base64url');
}

export function decodeCursor(cursor?: string): { createdAt?: Date; id?: string } | null {
  if (!cursor) return null;
  try {
    const parsed = JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8')) as {
      c?: string;
      i?: string;
    };
    return {
      createdAt: parsed.c ? new Date(parsed.c) : undefined,
      id: parsed.i,
    };
  } catch {
    return null;
  }
}

/**
 * Cursor pagination over `createdAt` descending, with `_id` as the tie-breaker.
 * The caller supplies the base filter; tenant scoping is always included.
 */
export async function paginate<T = Record<string, unknown>>(
  model: Model<unknown>,
  filter: Record<string, unknown>,
  options: { limit?: number; cursor?: string; sort?: Record<string, 1 | -1> } = {},
): Promise<CursorPage<T>> {
  const limit = Math.min(Math.max(options.limit ?? 25, 1), 100);
  const sort = options.sort ?? { createdAt: -1, _id: -1 };
  const cursor = decodeCursor(options.cursor);

  const query: Record<string, unknown> = { ...filter };
  if (cursor?.createdAt && cursor.id) {
    query.$or = [
      { createdAt: { $lt: cursor.createdAt } },
      { createdAt: cursor.createdAt, _id: { $lt: cursor.id } },
    ];
  }

  const rows = await model
    .find(query)
    .sort(sort)
    .limit(limit + 1)
    .lean()
    .exec();

  const hasMore = rows.length > limit;
  const items = (hasMore ? rows.slice(0, limit) : rows) as T[];
  const last = items[items.length - 1] as
    | { _id?: string; id?: string; createdAt?: Date }
    | undefined;

  return {
    items,
    nextCursor:
      hasMore && last
        ? encodeCursor({ createdAt: last.createdAt, id: String(last._id ?? last.id) })
        : null,
  };
}
