export type QueryValue =
  | string
  | number
  | boolean
  | undefined
  | null
  | readonly (string | number)[]
  | Readonly<Record<string, string>>;

/**
 * Serializes params the way MangaDex expects:
 * arrays → `key[]=a&key[]=b`, objects → `key[field]=value`.
 */
export function buildQuery(params: Record<string, QueryValue>): string {
  const parts: string[] = [];
  const push = (key: string, value: string | number | boolean) =>
    // Keys are internal constants; brackets are kept readable on purpose.
    parts.push(`${key}=${encodeURIComponent(String(value))}`);

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue;
    if (Array.isArray(value)) {
      for (const item of value) push(`${key}[]`, item);
    } else if (typeof value === 'object') {
      for (const [field, fieldValue] of Object.entries(value)) push(`${key}[${field}]`, fieldValue);
    } else {
      push(key, value as string | number | boolean);
    }
  }
  return parts.length ? `?${parts.join('&')}` : '';
}
