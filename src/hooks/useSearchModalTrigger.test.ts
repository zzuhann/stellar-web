import { renderHook } from '@testing-library/react';
import { describe, expect, it, beforeEach } from 'vitest';
import useSearchModalTrigger from './useSearchModalTrigger';
import { useSearchModalStore } from '@/store/useSearchModalStore';

const resetStore = () =>
  useSearchModalStore.setState({ isOpen: false, entryPoint: null, triggerRef: null });

describe('useSearchModalTrigger', () => {
  beforeEach(resetStore);

  it('openSearch opens the shared store with the given entryPoint and its own ref (TC-003/009/022)', () => {
    const { result } = renderHook(() => useSearchModalTrigger<HTMLButtonElement>('search_section'));

    result.current.openSearch();

    const state = useSearchModalStore.getState();
    expect(state.isOpen).toBe(true);
    expect(state.entryPoint).toBe('search_section');
    expect(state.triggerRef).toBe(result.current.ref);
  });
});
