/**
 * Converts a Mongoose document or lean object into the API shape: `_id` becomes
 * `id`, internal fields are dropped, and nested documents are handled.
 */
export function serialize<T = Record<string, unknown>>(value: unknown): T {
  if (value === null || value === undefined) return value as T;
  if (Array.isArray(value)) return value.map((item) => serialize(item)) as T;
  if (value instanceof Date) return value.toISOString() as T;
  if (typeof value !== 'object') return value as T;

  const source =
    typeof (value as { toObject?: () => unknown }).toObject === 'function'
      ? (value as { toObject: () => Record<string, unknown> }).toObject()
      : (value as Record<string, unknown>);

  const output: Record<string, unknown> = {};
  for (const [key, item] of Object.entries(source)) {
    if (key === '__v') continue;
    if (key === '_id') {
      output.id = String(item);
      continue;
    }
    output[key] = serialize(item);
  }
  return output as T;
}

export function serializeList<T = Record<string, unknown>>(items: unknown[]): T[] {
  return items.map((item) => serialize<T>(item));
}
