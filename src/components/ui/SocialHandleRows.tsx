import type { ReactNode } from 'react';
import type { EventSocialMedia } from '@/types';
import { SOCIAL_PLATFORMS, parseSocialMediaHandles } from '@/utils/socialMedia';
import { InstagramIcon, ThreadsIcon } from './SocialMediaIcons';

const ICONS = { instagram: InstagramIcon, threads: ThreadsIcon };

interface SocialHandleRowsProps {
  socialMedia: EventSocialMedia;
  classes: { item: string; icon: string; content: string; value: string };
  renderLink: (handle: string, platform: 'instagram' | 'threads', href: string) => ReactNode;
}

export default function SocialHandleRows({
  socialMedia,
  classes,
  renderLink,
}: SocialHandleRowsProps) {
  return SOCIAL_PLATFORMS.map(({ key, label, baseUrl }) => {
    const value = socialMedia[key];
    const Icon = ICONS[key];
    return (
      value && (
        <div key={key} className={classes.item}>
          <div className={classes.icon}>
            <Icon size={20} color="var(--color-text-secondary)" aria-hidden="true" />
            <span className="sr-only">{label}</span>
          </div>
          <div className={classes.content}>
            <div className={classes.value}>
              {parseSocialMediaHandles(value).map((handle, index, handles) => (
                <span key={handle}>
                  {renderLink(handle, key, `${baseUrl}${handle}`)}
                  {index < handles.length - 1 && '、'}
                </span>
              ))}
            </div>
          </div>
        </div>
      )
    );
  });
}
