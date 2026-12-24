import { css } from '@/styled-system/css';

const notice = css({
  marginTop: '3',
  marginX: '4',
  marginBottom: '3',
  display: 'flex',
  flexDirection: 'column',
  gap: '1.5',
  background: 'color.info.background',
  border: '1px solid',
  borderColor: 'color.info.border',
  borderRadius: 'radius.md',
  paddingY: '3',
  paddingX: '3.5',
  color: 'color.info.text',
});

const noticeTitle = css({
  textStyle: 'bodySmall',
  fontWeight: 'semibold',
  margin: 0,
});

const noticeBody = css({
  textStyle: 'caption',
  lineHeight: '1.55',
  margin: 0,
});

const badge = css({
  alignSelf: 'flex-start',
  textStyle: 'caption',
  fontWeight: 'semibold',
  paddingY: '1',
  paddingX: '2.5',
  borderRadius: '999px',
  background: 'amber.50',
  color: 'amber.800',
});

// 預覽頁上方說明條（畫布 ⑤）
export default function PreviewNotice() {
  return (
    <div role="note" className={notice}>
      <span className={badge}>草稿預覽</span>
      <p className={noticeTitle}>這是 STELLAR 協助上架的活動頁草稿，目前尚未公開。</p>
      <p className={noticeBody}>
        若資料正確無誤，可以點擊下方的「直接上架」按鈕；如果未來想要自己編輯資訊，可以點擊「我要自己編輯」。
      </p>
    </div>
  );
}
