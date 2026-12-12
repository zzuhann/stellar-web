// Coords must not reach Sentry; keys are parsed by hand because URLSearchParams decodes malformed percent-encoding leniently, so an undecodable key drops the whole query.

const COORD_QUERY_KEYS = new Set(['lat', 'lng']);

const isCoordKey = (key: string): boolean => COORD_QUERY_KEYS.has(key.toLowerCase());

/** Strict decode of one query key; null on malformed percent-encoding. */
function decodeQueryKey(rawKey: string): string | null {
  try {
    return decodeURIComponent(rawKey.replace(/\+/g, ' '));
  } catch {
    return null;
  }
}

// null means a key failed to decode (caller must fail closed); '' just means empty input.
function redactRawQuery(rawQuery: string): string | null {
  if (rawQuery === '') return '';

  const pairs = rawQuery.split('&');
  const outputPairs: string[] = [];

  for (const pair of pairs) {
    const eqIndex = pair.indexOf('=');
    const rawKey = eqIndex === -1 ? pair : pair.slice(0, eqIndex);
    const decodedKey = decodeQueryKey(rawKey);
    if (decodedKey === null) return null;

    outputPairs.push(isCoordKey(decodedKey) ? `${decodedKey}=REDACTED` : pair);
  }

  return outputPairs.join('&');
}

// Placeholder base so new URL() can parse relative paths.
const RELATIVE_URL_BASE = 'http://internal';

export function redactCoordsFromUrl(urlOrPath: string): string {
  try {
    const url = new URL(urlOrPath, RELATIVE_URL_BASE);
    const isRelativeInput = url.origin === RELATIVE_URL_BASE;
    const origin = isRelativeInput ? '' : url.origin;
    const rawQuery = url.search.startsWith('?') ? url.search.slice(1) : url.search;

    const redacted = redactRawQuery(rawQuery);
    if (redacted === null) {
      return origin + url.pathname;
    }

    const query = redacted ? `?${redacted}` : '';
    return origin + url.pathname + query;
  } catch {
    return urlOrPath.split('?')[0];
  }
}

export function redactCoordsFromQueryString(queryString: string): string {
  const hasLeadingMark = queryString.startsWith('?');
  const rawQuery = hasLeadingMark ? queryString.slice(1) : queryString;

  const redacted = redactRawQuery(rawQuery);
  if (!redacted) return '';

  return hasLeadingMark ? `?${redacted}` : redacted;
}
