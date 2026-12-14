import showToast from '@/lib/toast';
import { buildPreviewDmUrl, type DmPlatform } from '@/utils/previewLink';

// Copies the DM-ready preview link (with utm) for the current site origin
export async function copyPreviewLink(
  eventId: string,
  previewKey: string,
  platform: DmPlatform
): Promise<boolean> {
  const url = buildPreviewDmUrl(window.location.origin, eventId, previewKey, platform);
  try {
    await navigator.clipboard.writeText(url);
    showToast.success('已複製預覽連結');
    return true;
  } catch {
    showToast.error('複製失敗，請手動選取連結複製');
    return false;
  }
}
