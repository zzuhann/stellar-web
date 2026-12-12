'use client';

import { useCallback, useMemo } from 'react';
import { useQueryStateContext, RouterMethod, SetQueryStateOptions } from './useQueryStateContext';

interface Options<T> {
  parse?: (value: string) => T;
  defaultValue?: T;
  defaultMethod?: RouterMethod;
}

type UseQueryStateReturn<T, D> = [
  D extends undefined ? T | null : D,
  (value: null | T, options?: SetQueryStateOptions) => void,
];

// Overloads for better TypeScript support
export function useQueryState<T = string>(
  name: string,
  options: Options<T> & { defaultValue: T }
): UseQueryStateReturn<T, typeof options.defaultValue>;

export function useQueryState<T = string>(
  name: string,
  options?: Options<T>
): UseQueryStateReturn<T, undefined>;

export function useQueryState<T = string>(
  name: string,
  { parse = parseAsString as () => T, defaultValue, defaultMethod = 'replace' }: Options<T> = {}
): UseQueryStateReturn<T, typeof defaultValue> {
  const { setState, params } = useQueryStateContext();
  const rawValue = params[name] ?? null;

  const value = useMemo(() => {
    if (rawValue === null) return defaultValue;
    try {
      return parse(rawValue);
    } catch {
      return defaultValue;
    }
  }, [rawValue, defaultValue, parse]);

  const setValue: UseQueryStateReturn<T, typeof defaultValue>[1] = useCallback(
    (value, options) => {
      setState(name, value, { ...options, method: options?.method ?? defaultMethod });
    },
    [defaultMethod, name, setState]
  );

  return [value as UseQueryStateReturn<T, typeof defaultValue>[0], setValue];
}

// Parse functions
export function parseAsString(value: string): string {
  try {
    const decoded = decodeURIComponent(value);
    return JSON.parse(decoded);
  } catch {
    return value;
  }
}

export function parseAsInt(value: string): number {
  return parseInt(value, 10);
}
