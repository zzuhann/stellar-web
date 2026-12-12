import { useRef } from 'react';
import { SearchModalEntryPoint, useSearchModalStore } from '@/store/useSearchModalStore';

// Shared wiring for every ArtistSearchModal entry point: the ref doubles as the focus-return target.
const useSearchModalTrigger = <T extends HTMLElement>(entryPoint: SearchModalEntryPoint) => {
  const ref = useRef<T>(null);
  const open = useSearchModalStore((state) => state.open);

  return { ref, openSearch: () => open(entryPoint, ref) };
};

export default useSearchModalTrigger;
