import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import AboutSearchButton from './AboutSearchButton';
import { useSearchModalStore } from '@/store/useSearchModalStore';
import { RouterContext } from 'next/dist/shared/lib/router-context.shared-runtime';
import type { NextRouter } from 'next/router';

const push = vi.fn();
// next/link in vitest is the Pages Router Link: without a router in context it never runs onNavigate.
const renderWithRouter = () =>
  render(
    <RouterContext.Provider
      value={{ push, prefetch: () => Promise.resolve() } as unknown as NextRouter}
    >
      <AboutSearchButton className="" />
    </RouterContext.Provider>
  );

const resetStore = () =>
  useSearchModalStore.setState({ isOpen: false, entryPoint: null, triggerRef: null });

describe('AboutSearchButton', () => {
  beforeEach(() => {
    resetStore();
    push.mockClear();
  });
  afterEach(cleanup);

  it('is a link to / so it still works before hydration', () => {
    renderWithRouter();
    const link = screen.getByRole('link', { name: '馬上搜尋' });
    expect(link.getAttribute('href')).toBe('/');
    expect(link.getAttribute('aria-haspopup')).toBe('dialog');
  });

  it('opens the shared search modal with entryPoint=about_page and its own ref', async () => {
    const user = userEvent.setup();
    renderWithRouter();

    const link = screen.getByRole('link', { name: '馬上搜尋' });
    await user.click(link);

    const state = useSearchModalStore.getState();
    expect(state.isOpen).toBe(true);
    expect(state.entryPoint).toBe('about_page');
    expect(state.triggerRef?.current).toBe(link);
    expect(push).not.toHaveBeenCalled();
  });

  it('leaves Cmd/Ctrl+click to the browser instead of opening the modal', async () => {
    const user = userEvent.setup();
    renderWithRouter();

    await user.keyboard('{Meta>}');
    await user.click(screen.getByRole('link', { name: '馬上搜尋' }));
    await user.keyboard('{/Meta}');

    expect(useSearchModalStore.getState().isOpen).toBe(false);
  });
});
