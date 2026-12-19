import { useEffect, useState } from 'react';

export type DeviceKind = 'MOBILE' | 'TABLET' | 'DESKTOP';

export interface DeviceProfile {
  kind: DeviceKind;
  isTouch: boolean;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  isLandscape: boolean;
  width: number;
  height: number;
}

function detectDevice(): DeviceProfile {
  if (typeof window === 'undefined') {
    return {
      kind: 'DESKTOP',
      isTouch: false,
      isMobile: false,
      isTablet: false,
      isDesktop: true,
      isLandscape: true,
      width: 1280,
      height: 720,
    };
  }

  const width = window.innerWidth;
  const height = window.innerHeight;
  const isLandscape = width >= height;
  const coarsePointer = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  const noHover = window.matchMedia?.('(hover: none)').matches ?? false;
  const touchPoints = typeof navigator !== 'undefined' ? navigator.maxTouchPoints ?? 0 : 0;
  const uaMobile =
    typeof navigator !== 'undefined' &&
    /Android|webOS|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  const uaTablet =
    typeof navigator !== 'undefined' && /iPad|Tablet|PlayBook|Silk/i.test(navigator.userAgent);

  const isTouch = coarsePointer || noHover || touchPoints > 0 || uaMobile || uaTablet;

  let kind: DeviceKind = 'DESKTOP';
  if (uaMobile || (isTouch && Math.min(width, height) < 600) || width < 640) {
    kind = 'MOBILE';
  } else if (uaTablet || (isTouch && width <= 1180) || (width >= 640 && width < 1024 && isTouch)) {
    kind = 'TABLET';
  } else {
    kind = 'DESKTOP';
  }

  return {
    kind,
    isTouch,
    isMobile: kind === 'MOBILE',
    isTablet: kind === 'TABLET',
    isDesktop: kind === 'DESKTOP',
    isLandscape,
    width,
    height,
  };
}

/**
 * Automatically detects whether the player is using a Mobile phone, Tablet, or Desktop PC.
 * Updates live on viewport resize, orientation changes, and pointer capability changes.
 */
export function useDeviceProfile(): DeviceProfile {
  const [profile, setProfile] = useState<DeviceProfile>(() => detectDevice());

  useEffect(() => {
    const update = () => setProfile(detectDevice());
    window.addEventListener('resize', update);
    window.addEventListener('orientationchange', update);
    const mq = window.matchMedia?.('(pointer: coarse)');
    mq?.addEventListener?.('change', update);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
      mq?.removeEventListener?.('change', update);
    };
  }, []);

  return profile;
}
