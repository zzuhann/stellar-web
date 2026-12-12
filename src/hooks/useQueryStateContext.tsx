'use client';

import {
  createContext,
  useContext,
  useCallback,
  useLayoutEffect,
  useMemo,
  ReactNode,
  useRef,
  useState,
} from 'react';
import { useSearchParams, usePathname } from 'next/navigation';

export type RouterMethod = 'replace' | 'push';

export interface SetQueryStateOptions {
  pathname?: string;
  method?: RouterMethod;
}

export interface QueryStateContextValue {
  setState: (key: string, value: unknown, options?: SetQueryStateOptions) => void;
  mergeUpdates: (fn: () => void, method?: RouterMethod) => void;
  params: Record<string, string>;
}

const QueryStateContext = createContext<QueryStateContextValue | null>(null);

function isNonNullable<T>(value: T): value is NonNullable<T> {
  return value !== null && value !== undefined;
}

function stringifyValue(value: unknown): string {
  if (value instanceof Date) {
    // 使用本地時區的日期，避免 UTC 轉換問題
    const year = value.getFullYear();
    const month = String(value.getMonth() + 1).padStart(2, '0');
    const day = String(value.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  if (typeof value === 'object') {
    return JSON.stringify(value);
  }
  return String(value);
}

export function QueryStateProvider({ children }: { children: ReactNode }) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const shouldMerge = useRef(false);
  const paramsToMerge = useRef<Record<string, unknown>>({});

  // 記錄透過 setState 設定但 URL 還未更新的值
  // （in-app browser / PWA 中 router.replace 不會觸發 searchParams 更新）
  const [pendingOverrides, setPendingOverrides] = useState<Record<string, string | null>>({});
  const [prevSearchParams, setPrevSearchParams] = useState(searchParams);

  // Render-time derived state：偵測 URL 外部變化（瀏覽器上下頁）
  // React 認可的 getDerivedStateFromProps 等價模式，不需 useEffect
  if (prevSearchParams !== searchParams) {
    setPrevSearchParams(searchParams);
    setPendingOverrides({});
  }

  // params = URL 值 + pendingOverrides 覆蓋
  const params = useMemo(() => {
    const base: Record<string, string> = {};
    searchParams.forEach((value, key) => {
      base[key] = value;
    });
    Object.entries(pendingOverrides).forEach(([key, value]) => {
      if (value !== null) {
        base[key] = value;
      } else {
        delete base[key];
      }
    });
    return base;
  }, [searchParams, pendingOverrides]);

  // Last params written to the URL. Two setState calls in one commit share the same `params`
  // closure, so building from `params` alone lets the second write undo the first.
  const latestParams = useRef(params);
  useLayoutEffect(() => {
    latestParams.current = params;
  }, [params]);

  // Builds from latestParams, not searchParams, which lags the URL and would drop fields just written.
  const writeParams = useCallback(
    (
      updates: Record<string, unknown>,
      method: RouterMethod = 'replace',
      targetPathname: string = pathname
    ) => {
      // 立即更新 pendingOverrides，確保 in-app browser 也能正常 re-render
      setPendingOverrides((prev) => {
        const next = { ...prev };
        Object.entries(updates).forEach(([key, value]) => {
          next[key] = isNonNullable(value) ? stringifyValue(value) : null;
        });
        return next;
      });

      const current = new URLSearchParams(latestParams.current);
      Object.entries(updates).forEach(([key, value]) => {
        if (isNonNullable(value)) {
          current.set(key, stringifyValue(value));
        } else {
          current.delete(key);
        }
      });

      const search = current.toString();
      const newUrl = search ? `${targetPathname}?${search}` : targetPathname;
      latestParams.current = Object.fromEntries(current);
      window.history[method === 'push' ? 'pushState' : 'replaceState'](null, '', newUrl);
    },
    [pathname]
  );

  const setState: QueryStateContextValue['setState'] = useCallback(
    (key, value, { pathname: optionPathname, method = 'replace' } = {}) => {
      if (shouldMerge.current) {
        paramsToMerge.current[key] = value;
        return;
      }
      writeParams({ [key]: value }, method, optionPathname);
    },
    [writeParams]
  );

  const mergeUpdates: QueryStateContextValue['mergeUpdates'] = useCallback(
    (fn, method = 'replace') => {
      shouldMerge.current = true;
      paramsToMerge.current = {};

      try {
        fn(); // Execute all the setState calls
        writeParams({ ...paramsToMerge.current }, method);
      } finally {
        shouldMerge.current = false;
      }
    },
    [writeParams]
  );

  const value = useMemo(
    (): QueryStateContextValue => ({
      setState,
      mergeUpdates,
      params,
    }),
    [setState, mergeUpdates, params]
  );

  return <QueryStateContext.Provider value={value}>{children}</QueryStateContext.Provider>;
}

export function useQueryStateContext() {
  const context = useContext(QueryStateContext);
  if (!context) {
    throw new Error('useQueryState must be used within a QueryStateProvider');
  }
  return context;
}
