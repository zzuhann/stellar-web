import Link from 'next/link';
import { css } from '@/styled-system/css';
import ExternalLink from '@/components/ui/ExternalLink';
import PhotoConstellation from './PhotoConstellation';
import AboutSearchButton from './AboutSearchButton';

const stats = [
  { value: '20,000+', label: '位粉絲來找過生咖' },
  { value: '700+', label: '收錄生咖' },
  { value: '300+', label: '收錄壽星' },
];

const steps = [
  { title: '搜尋藝人', description: '在搜尋框輸入名字' },
  {
    title: '在地圖上看他的生咖',
    description: '透過地圖查看生咖位置，一眼就可以知道附近有沒有生咖',
  },
  {
    title: '進入生咖的詳情頁',
    description: '點進詳情頁看活動日期、地點、預約方式和應援物，也能到主辦的貼文確認最新資訊',
  },
];

const pageContainer = css({
  minHeight: '100dvh',
  background: 'color.background.primary',
});

const inner = css({
  maxWidth: '640px',
  margin: '0 auto',
  // Clears the fixed 70px site header, same top offset as before
  paddingTop: '25',
  paddingX: '4',
  paddingBottom: '16',
  display: 'flex',
  flexDirection: 'column',
  gap: '16',
});

const stack = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '4',
});

// Brand name stays the semantic h1 for SEO, but visually yields to the fan's moment
const heroLabel = css({
  textStyle: 'bodySmall',
  fontWeight: 'medium',
  color: 'color.text.secondary',
  letterSpacing: '0.02em',
  margin: '0',
});

const heroHeadline = css({
  textStyle: 'h1',
  color: 'color.text.primary',
  margin: '0',
  textWrap: 'balance',
});

const underlined = css({
  position: 'relative',
  whiteSpace: 'nowrap',
});

const underlineMark = css({
  position: 'absolute',
  left: '-2px',
  bottom: '-6px',
  width: 'calc(100% + 4px)',
  height: '12px',
  overflow: 'visible',
  pointerEvents: 'none',
  fill: 'none',
  stroke: 'color.primary',
  strokeWidth: '1.6',
  strokeLinecap: 'round',
});

const sectionTitle = css({
  textStyle: 'h2',
  color: 'color.text.primary',
  margin: '0',
  textWrap: 'balance',
});

const bodyText = css({
  textStyle: 'body',
  color: 'color.text.primary',
  lineHeight: '1.75',
  margin: '0',
});

const punchline = css({
  textStyle: 'h3',
  color: 'color.text.primary',
  margin: '0',
  marginTop: '2',
});

const statsRow = css({
  display: 'grid',
  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
  gap: '2',
  paddingY: '6',
  borderY: '1px solid',
  borderColor: 'color.border.light',
});

const stat = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '1.5',
  textAlign: 'center',
  minWidth: '0',
});

const statValue = css({
  textStyle: 'h1',
  color: 'color.text.primary',
  lineHeight: '1',
  fontVariantNumeric: 'tabular-nums',
  // "20,000+" outgrows a third of a 320px screen at the h1 size
  '@media (max-width: 359px)': { fontSize: '2xl' },
});

const statLabel = css({
  textStyle: 'caption',
  color: 'color.text.secondary',
  textWrap: 'balance',
});

const quote = css({
  margin: '0',
  padding: '5',
  background: 'color.background.secondary',
  borderRadius: 'radius.lg',
  display: 'flex',
  flexDirection: 'column',
  gap: '2',
});

const quoteText = css({
  textStyle: 'h4',
  color: 'color.text.primary',
  margin: '0',
});

const quoteBy = css({
  textStyle: 'caption',
  color: 'color.text.secondary',
});

const stepList = css({
  listStyle: 'none',
  margin: '0',
  padding: '0',
});

const stepItem = css({
  display: 'grid',
  gridTemplateColumns: '28px minmax(0, 1fr)',
  columnGap: '3',
  rowGap: '1',
  paddingY: '4',
});

const stepNumber = css({
  gridRow: 'span 2',
  width: '28px',
  height: '28px',
  borderRadius: 'radius.circle',
  border: '1px solid',
  borderColor: 'color.border.light',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  textStyle: 'caption',
  color: 'color.primary',
  fontVariantNumeric: 'tabular-nums',
});

const stepTitle = css({
  textStyle: 'h4',
  color: 'color.text.primary',
  margin: '0',
});

const stepDesc = css({
  textStyle: 'bodySmall',
  color: 'color.text.secondary',
  margin: '0',
});

// A tinted panel marks that the protagonist switches from fans to hosts
const hostPanel = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '4',
  paddingY: '6',
  paddingX: '5',
  background: 'color.background.secondary',
  borderRadius: 'radius.lg',
});

const hostQuote = css({
  textStyle: 'h4',
  color: 'color.text.primary',
  lineHeight: '1.7',
  margin: '0',
});

const hostActions = css({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  columnGap: '5',
  rowGap: '2',
  marginTop: '2',
});

const outlineButton = css({
  display: 'inline-flex',
  alignItems: 'center',
  minHeight: '44px',
  paddingX: '5',
  borderRadius: 'radius.md',
  border: '1px solid',
  borderColor: 'color.primary',
  background: 'color.background.primary',
  color: 'color.primary',
  textStyle: 'button',
  textDecoration: 'none',
});

const textLink = css({
  display: 'inline-flex',
  alignItems: 'center',
  minHeight: '44px',
  textStyle: 'button',
  color: 'color.primary',
  textDecoration: 'underline',
  textUnderlineOffset: '3px',
  _hover: { color: 'color.primaryHover' },
});

const finalCta = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '6',
  textAlign: 'center',
  paddingY: '12',
  borderTop: '1px solid',
  borderTopColor: 'color.border.light',
});

const primaryButton = css({
  display: 'inline-flex',
  alignItems: 'center',
  minHeight: '48px',
  paddingX: '7',
  borderRadius: 'radius.md',
  background: 'color.primary',
  color: 'white',
  textStyle: 'button',
  textDecoration: 'none',
  _hover: { background: 'color.primaryHover' },
  _focusVisible: { outline: '2px solid', outlineColor: 'color.primary', outlineOffset: '2px' },
});

export default function AboutPage() {
  return (
    <main id="main-content" className={pageContainer}>
      <div className={inner}>
        <section aria-label="關於 STELLAR" className={stack}>
          <h1 className={heroLabel}>STELLAR 台灣生咖、生日應援平台</h1>
          <p className={heroHeadline}>
            <span className={css({ whiteSpace: 'nowrap' })}>本命生日那天，</span>
            <span className={underlined}>
              走進了一間生咖
              <svg
                className={underlineMark}
                viewBox="0 0 190 12"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path
                  d="M2 7 C 30 3, 60 10, 92 6 S 150 2, 186 8"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            </span>
            。
          </p>
          <PhotoConstellation />
          <p className={bodyText}>
            周圍的一切都是他，身邊是一群跟你一樣喜歡他的人，有的人拿著娃娃跟應援物拍照、有的人彼此聊天，分享自己為什麼喜歡他。大家都來到同一個空間為他過生日呢。
          </p>
        </section>

        <section aria-labelledby="about-problem" className={stack}>
          <h2 id="about-problem" className={sectionTitle}>
            想找到想去的生咖，卻要看演算法臉色
          </h2>
          <p className={bodyText}>
            生咖的消息散落在 Threads、IG，如果不特別去找，就由演算法決定。
            <br />
            即使搜尋、甚至發文問了，還是會想「真的沒人在我的城市辦他的生咖嗎？」
          </p>
          <p className={punchline}>有時候其實有，只是你沒滑到。</p>
        </section>

        <section aria-labelledby="about-origin" className={stack}>
          <h2 id="about-origin" className={sectionTitle}>
            我們也是這樣過來的
          </h2>
          <p className={bodyText}>
            開始追星之後，每到喜歡的成員生日，就會想去他的生咖。
            <br />
            可是每年都要反覆確認好幾次，確認完還是不確定有沒有漏掉，只能等熱心的人跳出來整理。
          </p>
          <p className={bodyText}>
            後來看到其他國家有粉絲一起維護的生咖
            app，我們就在想：台灣如果有自己的生咖地圖會有多好呢～！2025 年 8 月，STELLAR 上線了。
          </p>
        </section>

        <div className={css({ display: 'flex', flexDirection: 'column', gap: '6' })}>
          <div className={statsRow} role="group" aria-label="平台統計">
            {stats.map((s) => (
              <div key={s.label} className={stat}>
                <span className={statValue}>{s.value}</span>
                <span className={statLabel}>{s.label}</span>
              </div>
            ))}
          </div>
          <figure className={quote}>
            <blockquote className={quoteText}>「台灣終於有這樣的平台了」</blockquote>
            <figcaption className={quoteBy}>—— 來自 STELLAR 使用者</figcaption>
          </figure>
        </div>

        <section
          aria-labelledby="about-steps"
          className={css({ display: 'flex', flexDirection: 'column', gap: '2' })}
        >
          <h2 id="about-steps" className={sectionTitle}>
            <span className={css({ whiteSpace: 'nowrap' })}>只要三個步驟，</span>
            <span className={css({ whiteSpace: 'nowrap' })}>就能找到想去的生咖</span>
          </h2>
          <ol className={stepList}>
            {steps.map((step, i) => (
              <li key={step.title} className={stepItem}>
                <span className={stepNumber} aria-hidden="true">
                  {i + 1}
                </span>
                <h3 className={stepTitle}>{step.title}</h3>
                <p className={stepDesc}>{step.description}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="about-host" className={hostPanel}>
          <h2 id="about-host" className={sectionTitle}>
            給正在籌辦生咖的你
          </h2>
          <p className={hostQuote}>
            粉絲走進門驚呼、露出笑容的那一刻，就是主辦最幸福的那一刻。
            <br />
            STELLAR 做的事，就是讓這兩個人在那扇門口相遇。
          </p>
          <p className={bodyText}>
            把生咖的宣傳貼文私訊給我們，我們會幫你放上平台；你也可以自己投稿。
            <br />
            讓更多人看到你舉辦的生日應援吧！
          </p>
          <div className={hostActions}>
            <ExternalLink
              href="https://www.threads.com/@_stellar.tw"
              platform="threads"
              eventPage="about"
              contentId="stellar_threads"
              className={outlineButton}
            >
              Threads 私訊 @_stellar.tw
            </ExternalLink>
            <Link href="/submit-event" className={textLink}>
              馬上去投稿
            </Link>
          </div>
        </section>

        <section aria-labelledby="about-cta" className={finalCta}>
          <h2 id="about-cta" className={sectionTitle}>
            此時此刻，我本命的生咖在哪呢？
          </h2>
          <AboutSearchButton className={primaryButton} />
        </section>
      </div>
    </main>
  );
}
