'use client';

import { useAuth } from '@/lib/auth-context';
import Link from 'next/link';
import { useState } from 'react';
import { usePathname } from 'next/navigation';
import AuthModal from '../auth/AuthModal';
import { css } from '@/styled-system/css';
import { useHeaderTitleStore } from '@/store/useHeaderTitleStore';
import { useSiteChromeStore } from '@/store/useSiteChromeStore';
import DesktopNav from './DesktopNav';
import BurgerButton from './BurgerButton';
import HeaderSearchButton from './HeaderSearchButton';
import MobileMenu from './MobileMenu';
import MobileBackButton, { shouldShowMobileBackButton } from './MobileBackButton';
import { isHomePath } from '@/utils';

const headerContainer = css({
  height: '70px',
  position: 'fixed',
  top: '0',
  left: '0',
  right: '0',
  zIndex: '50',
  paddingY: '4',
  paddingX: '6',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  borderBottom: '1px solid',
  borderBottomColor: 'color.border.medium',
  boxShadow: 'shadow.md',
  backgroundColor: 'color.background.primary',
  boxSizing: 'border-box',
  // display: flex above would otherwise override the hidden attribute
  '&[hidden]': { display: 'none' },
});

const srOnly = css({
  position: 'absolute',
  width: '1px',
  height: '1px',
  padding: '0',
  margin: '-1px',
  overflow: 'hidden',
  clip: 'rect(0, 0, 0, 0)',
  whiteSpace: 'nowrap',
  border: '0',
});

const logoLink = css({
  display: 'inline-flex',
  alignItems: 'center',
  minWidth: '44px',
  minHeight: '44px',
});

const leftSlot = css({
  display: 'flex',
  alignItems: 'center',
});

const hideLogoOnMobile = css({
  '@media (max-width: 768px)': {
    display: 'none',
  },
});

const logoImage = css({
  width: '120px',
  height: 'auto',
  display: 'block',
});

const titleContainer = css({
  position: 'absolute',
  left: '50%',
  top: '50%',
  transform: 'translate(-50%, -50%)',
  width: 'min(260px, calc(100% - 260px))',
  textAlign: 'center',
  pointerEvents: 'none',
});

const titleText = css({
  fontWeight: 'semibold',
  color: 'color.text.primary',
  whiteSpace: 'normal',
  overflowWrap: 'break-word',
  lineHeight: '1.3',
  display: 'block',
  fontSize: 'clamp(11px, 3.2vw, 14px)',
});

// Map page's eyebrow (artist name): small, secondary color, single line with ellipsis so the fixed heading below always stays intact.
const titleEyebrow = css({
  textStyle: 'caption',
  color: 'color.text.secondary',
  display: 'block',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
});

// Map page's fixed heading ("生日應援地圖"): large, bold, primary color.
const titleHeading = css({
  textStyle: 'bodyStrong',
  color: 'color.text.primary',
  display: 'block',
  whiteSpace: 'nowrap',
});

const Header = () => {
  const { authModalOpen, toggleAuthModal } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const closeMobileMenu = () => setMobileMenuOpen(false);
  const pathname = usePathname();
  const showMobileBackButton = shouldShowMobileBackButton(pathname);
  const title = useHeaderTitleStore((state) => state.title);
  const eyebrow = useHeaderTitleStore((state) => state.eyebrow);
  const chromeHidden = useSiteChromeStore((state) => state.hidden);

  return (
    <>
      {/* hidden, not unmounted: MobileBackButton keeps its in-site depth across routes */}
      <header className={headerContainer} hidden={chromeHidden}>
        {/* Other pages own their h1; a site-wide one here would duplicate it */}
        {isHomePath(pathname) && <h1 className={srOnly}>STELLAR | 台灣生日應援地圖平台</h1>}
        <div className={leftSlot}>
          <MobileBackButton pathname={pathname} />
          <Link
            href="/"
            className={`${logoLink} ${showMobileBackButton ? hideLogoOnMobile : ''}`}
            aria-label="STELLAR 首頁"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/icon-with-text.png"
              alt="STELLAR"
              width={120}
              height={120}
              className={logoImage}
              loading="eager"
              decoding="async"
            />
          </Link>
        </div>

        {title && (
          <h1 className={titleContainer}>
            {eyebrow ? (
              <>
                <span className={titleEyebrow}>{eyebrow}</span>
                <span className={titleHeading}>{title}</span>
              </>
            ) : (
              <span className={titleText}>{title}</span>
            )}
          </h1>
        )}

        {/* Desktop Navigation */}
        <DesktopNav />

        {/* Mobile Burger Menu Button */}
        <div
          className={css({
            display: 'none',
            '@media (max-width: 768px)': {
              display: 'flex',
            },
          })}
        >
          <HeaderSearchButton />
          <BurgerButton
            onClick={() => setMobileMenuOpen(true)}
            ariaExpanded={mobileMenuOpen}
            ariaLabel={mobileMenuOpen ? '關閉選單' : '開啟選單'}
          />
        </div>
      </header>

      <MobileMenu isOpen={mobileMenuOpen} closeMobileMenu={closeMobileMenu} />
      <AuthModal isOpen={authModalOpen} onClose={toggleAuthModal} initialMode="signin" />
    </>
  );
};

export default Header;
