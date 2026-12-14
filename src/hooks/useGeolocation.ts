import { useState, useCallback } from 'react';

interface GeolocationState {
  latitude: number | null;
  longitude: number | null;
  isLoading: boolean;
  error: string | null;
  isSupported: boolean;
}

const POSITION_OPTIONS: PositionOptions = {
  enableHighAccuracy: false,
  timeout: 10000,
  maximumAge: 600000,
};

export function useGeolocation() {
  const [state, setState] = useState<GeolocationState>({
    latitude: null,
    longitude: null,
    isLoading: false,
    error: null,
    isSupported: typeof navigator !== 'undefined' && 'geolocation' in navigator,
  });
  const { isSupported } = state;

  const getCurrentPosition = useCallback(() => {
    if (!isSupported) return;

    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setState({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          isLoading: false,
          error: null,
          isSupported: true,
        });
      },
      (error) => {
        const errorMessage =
          error.code === error.PERMISSION_DENIED
            ? '因為你拒絕了位置權限請求，可以在瀏覽器設定中重新打開'
            : '無法取得你的位置';

        setState((prev) => ({ ...prev, isLoading: false, error: errorMessage }));
      },
      POSITION_OPTIONS
    );
  }, [isSupported]);

  return { ...state, getCurrentPosition };
}
