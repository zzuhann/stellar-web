import { useAuth } from '@/lib/auth-context';
import { css, cva } from '@/styled-system/css';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { useFocusTrap } from '@/hooks/useFocusTrap';
import { useScrollLock } from '@/hooks/useScrollLock';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { sendGAEvent } from '@next/third-parties/google';

const mobileMenu = cva({
  base: {
    display: 'flex',
    flexDirection: 'column',
    position: 'fixed',
    top: '0',
    right: '0',
    height: '100vh',
    width: '280px',
    background: 'white',
    boxShadow: 'shadow.lg',
    transition: 'transform 0.3s ease',
    zIndex: '101',
    overflowY: 'auto',
  },
  variants: {
    isOpen: {
      true: {
        transform: 'translateX(0)',
      },
      false: {
        transform: 'translateX(100%)',
      },
    },
  },
});

const mobileMenuHeader = css({
  paddingY: '4',
  paddingX: '5',
  borderBottom: '1px solid',
  borderBottomColor: 'color.border.light',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
});

const mobileMenuTitle = css({
  textStyle: 'h4',
  fontWeight: 'semibold',
  color: 'color.text.primary',
  margin: '0',
});

const closeButton = css({
  background: 'none',
  border: 'none',
  color: 'color.text.primary',
  cursor: 'pointer',
  padding: '1',
  borderRadius: 'radius.sm',
  transition: 'background 0.2s ease',
  '&:hover': {
    background: 'color.background.secondary',
  },
});

const mobileMenuContent = css({
  flex: '1',
  padding: '5',
  display: 'flex',
  flexDirection: 'column',
  gap: '2',
});

const mobileMenuButton = css({
  width: '100%',
  textAlign: 'left',
  background: 'none',
  border: 'none',
  paddingY: '2',
  paddingX: '0',
  textStyle: 'body',
  color: 'color.text.primary',
  cursor: 'pointer',
  borderRadius: 'radius.md',
  transition: 'background 0.2s ease, color 0.2s ease',
  display: 'flex',
  alignItems: 'center',
  gap: '3',
});

const description = css({
  textStyle: 'bodySmall',
  color: 'color.text.secondary',
  cursor: 'default',
  userSelect: 'none',
});

const menuSeparator = css({
  borderTop: '1px solid',
  borderTopColor: 'color.border.light',
  marginY: '2',
});

const mobileMenuOverlay = cva({
  base: {
    display: 'block',
    position: 'fixed',
    top: '0',
    left: '0',
    right: '0',
    bottom: '0',
    background: 'alpha.black.50',
    border: 'none',
    cursor: 'default',
    zIndex: '100',
    transition: 'opacity 0.3s ease, visibility 0.3s ease',
  },
  variants: {
    isOpen: {
      true: {
        opacity: '1',
        visibility: 'visible',
      },
      false: {
        opacity: '0',
        visibility: 'hidden',
      },
    },
  },
});

type MobileMenuProps = {
  isOpen: boolean;
  closeMobileMenu: () => void;
};

const MobileMenu = ({ isOpen, closeMobileMenu }: MobileMenuProps) => {
  const { user, userData, signOut, toggleAuthModal, loading } = useAuth();
  const pathname = usePathname();

  // 使用 focus trap 和 scroll lock
  const focusTrapRef = useFocusTrap<HTMLDivElement>(isOpen);
  useScrollLock(isOpen);

  return (
    <>
      <button
        type="button"
        className={mobileMenuOverlay({ isOpen })}
        onClick={closeMobileMenu}
        aria-label="點擊關閉選單"
        tabIndex={isOpen ? 0 : -1}
      />
      <nav
        ref={focusTrapRef}
        className={mobileMenu({ isOpen })}
        role="dialog"
        aria-modal="true"
        aria-labelledby="mobile-menu-title"
        aria-hidden={!isOpen}
      >
        <div className={mobileMenuHeader}>
          <h3 id="mobile-menu-title" className={mobileMenuTitle}>
            選單
          </h3>
          <button className={closeButton} onClick={closeMobileMenu} aria-label="關閉選單">
            <XMarkIcon width={24} height={24} aria-hidden="true" />
          </button>
        </div>

        <div className={mobileMenuContent}>
          {!loading && user && userData?.role === 'admin' && (
            <Link href="/admin-new" className={mobileMenuButton} onClick={closeMobileMenu}>
              管理員審核
            </Link>
          )}

          <Link
            href="/venues"
            prefetch={false}
            className={mobileMenuButton}
            onClick={() => {
              sendGAEvent('event', 'nav_venues', {
                event_page: pathname,
                user_id: user?.uid ?? '',
                content_id: 'mobile_menu',
              });
              closeMobileMenu();
            }}
          >
            找生咖場地
          </Link>
          <Link
            href="/submit-event"
            prefetch={false}
            className={mobileMenuButton}
            onClick={(e) => {
              sendGAEvent('event', 'nav_submit_event', {
                event_page: pathname,
                user_id: user?.uid ?? '',
                content_id: 'mobile_menu',
              });
              if (!user) {
                e.preventDefault();
                toggleAuthModal('/submit-event');
              }
              closeMobileMenu();
            }}
          >
            舉辦生日應援
          </Link>
          <Link
            href="/submit-artist"
            prefetch={false}
            className={mobileMenuButton}
            onClick={(e) => {
              sendGAEvent('event', 'nav_submit_artist', {
                event_page: pathname,
                user_id: user?.uid ?? '',
                content_id: 'mobile_menu',
              });
              if (!user) {
                e.preventDefault();
                toggleAuthModal('/submit-artist');
              }
              closeMobileMenu();
            }}
          >
            新增藝人
          </Link>

          {!loading && (
            <>
              <div className={menuSeparator} role="separator" aria-hidden="true" />
              {user ? (
                <>
                  <div className={description}>{userData?.displayName || 'member'}</div>
                  <Link
                    href="/my-submissions"
                    className={mobileMenuButton}
                    onClick={closeMobileMenu}
                  >
                    我的投稿
                  </Link>
                  <Link href="/my-favorite" className={mobileMenuButton} onClick={closeMobileMenu}>
                    我想去
                  </Link>
                  <Link href="/settings" className={mobileMenuButton} onClick={closeMobileMenu}>
                    設定
                  </Link>
                  <button
                    className={mobileMenuButton}
                    onClick={() => {
                      signOut();
                      closeMobileMenu();
                    }}
                  >
                    登出
                  </button>
                </>
              ) : (
                <button
                  className={mobileMenuButton}
                  onClick={() => {
                    toggleAuthModal();
                    closeMobileMenu();
                  }}
                >
                  登入 / 註冊
                </button>
              )}
            </>
          )}
        </div>
      </nav>
    </>
  );
};

export default MobileMenu;
