import Link from 'next/link';
import { css } from '@/styled-system/css';
import StatCounter from './StatCounter';
import FadeIn from '@/components/ui/FadeIn';
import ExternalLink from '@/components/ui/ExternalLink';

const steps = [
  { title: '搜尋藝人', description: '在搜尋框輸入他的名字' },
  {
    title: '在地圖上看他的生咖',
    description: '他的生咖分布標在台灣的地圖上，一眼就可以知道哪一場就在你附近',
  },
  {
    title: '進入生咖的詳情頁',
    description: '點進詳情頁看活動日期、地點、預約方式和應援物，也能到主辦的貼文確認最新資訊',
  },
];

const pageContainer = css({
  minHeight: '100vh',
  background: 'color.background.primary',
});

const inner = css({
  maxWidth: '600px',
  margin: '0 auto',
  paddingTop: '25',
  paddingX: '8',
  paddingBottom: '16',
  '@media (min-width: 768px)': {
    paddingX: '6',
  },
});

const divider = css({
  border: 'none',
  borderTop: '1px solid',
  borderTopColor: 'color.border.light',
  margin: '0',
});

const heroTitle = css({
  textStyle: 'h2',
  color: 'color.text.primary',
  letterSpacing: '-0.01em',
  margin: '0 0 20px 0',
});

const heroDesc = css({
  textStyle: 'body',
  color: 'color.text.primary',
  margin: '0',
  lineHeight: '1.8',
});

const section = css({
  paddingY: '10',
});

const sectionTitle = css({
  textStyle: 'h2',
  color: 'color.text.primary',
  margin: '0 0 10px 0',
  letterSpacing: '-0.01em',
});

const sectionDesc = css({
  textStyle: 'bodySmall',
  color: 'color.text.secondary',
  margin: '0',
  lineHeight: '1.8',
});

const punchline = css({
  textStyle: 'bodySmall',
  color: 'color.text.primary',
  fontWeight: '500',
  margin: '0',
  lineHeight: '1.8',
});

const paragraphGap = css({
  '& > p + p': { marginTop: '4' },
});

const statsRow = css({
  display: 'grid',
  gridTemplateColumns: 'repeat(3, 1fr)',
  paddingTop: '10',
  paddingBottom: '6',
});

const quote = css({
  margin: '0 0 40px 0',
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
  display: 'flex',
  gap: '4',
  paddingY: '4',
  alignItems: 'flex-start',
});

const stepNumber = css({
  flexShrink: '0',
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
  margin: '0 0 4px 0',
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
  gap: '4',
  marginTop: '6',
});

const outlineButton = css({
  display: 'inline-flex',
  alignItems: 'center',
  minHeight: '44px',
  paddingX: '5',
  borderRadius: 'radius.md',
  border: '1px solid',
  borderColor: 'color.primary',
  color: 'color.primary',
  textStyle: 'button',
  textDecoration: 'none',
  transition: 'background-color 120ms ease-out',
  '&:hover': { background: 'color.background.secondary' },
});

const textLink = css({
  display: 'inline-flex',
  alignItems: 'center',
  minHeight: '44px',
  textStyle: 'button',
  color: 'color.primary',
  textDecoration: 'underline',
  textUnderlineOffset: '3px',
  '&:hover': { color: 'color.primaryHover' },
});

const finalCta = css({
  marginTop: '6',
  paddingY: '10',
  paddingX: '5',
  background: 'color.background.secondary',
  borderRadius: 'radius.lg',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '6',
  textAlign: 'center',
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
  transition: 'background-color 120ms ease-out',
  '&:hover': { background: 'color.primaryHover' },
});

export default function AboutPage() {
  return (
    <main id="main-content" className={pageContainer}>
      <div className={inner}>
        <section aria-label="關於 STELLAR">
          <FadeIn>
            <h1 className={heroTitle}>STELLAR 台灣生咖地圖</h1>
            <p className={heroDesc}>
              本命生日那天，走進一間為他佈置的咖啡廳。
              <br />
              整個空間都是他，身邊是一群跟你一樣喜歡他的人，拍照、喝飲料、聊天，一起替他過生日。
            </p>
          </FadeIn>
        </section>

        <hr className={divider} style={{ marginTop: '40px' }} />

        <FadeIn delay={100}>
          <section className={section} aria-labelledby="about-problem">
            <h2 id="about-problem" className={sectionTitle}>
              可是生咖在哪裡，常常要看運氣、拼毅力
            </h2>
            <div className={paragraphGap}>
              <p className={sectionDesc}>
                生咖的消息散落在 Threads、IG 的各個角落，你會看到哪幾場，由演算法決定。
                <br />
                即使搜尋了、發文問了，還是會想「真的沒人在我的城市辦他的生咖嗎？」
              </p>
              <p className={punchline}>有時候其實有，只是你沒滑到。</p>
            </div>
          </section>
        </FadeIn>

        <hr className={divider} />

        <FadeIn delay={100}>
          <section className={section} aria-labelledby="about-origin">
            <h2 id="about-origin" className={sectionTitle}>
              我們也是這樣找的
            </h2>
            <div className={paragraphGap}>
              <p className={sectionDesc}>
                開始追星之後，每到喜歡的成員生日，就會想去他的生咖。
                <br />
                可是每年都要反覆確認好幾次，確認完還是不確定有沒有漏掉，只能等熱心的人跳出來整理。
              </p>
              <p className={sectionDesc}>
                後來看到其他國家有粉絲一起維護的生咖
                app，我們就在想：台灣如果有自己的生咖地圖會有多好呢～！2025 年 8 月，STELLAR
                上線了。
              </p>
            </div>
          </section>
        </FadeIn>

        <hr className={divider} />

        <FadeIn delay={100}>
          <div className={statsRow} aria-label="平台統計">
            <StatCounter target={20000} suffix="+" label="位粉絲來找過生咖" />
            <StatCounter target={700} suffix="+" label="收錄生咖" />
            <StatCounter target={300} suffix="+" label="收錄壽星" />
          </div>
          <figure className={quote}>
            <blockquote className={quoteText}>「台灣終於有這樣的平台了」</blockquote>
            <figcaption className={quoteBy}>—— 來自 STELLAR 使用者</figcaption>
          </figure>
        </FadeIn>

        <hr className={divider} />

        <FadeIn delay={100}>
          <section className={section} aria-labelledby="about-steps">
            <h2 id="about-steps" className={sectionTitle}>
              只要三個步驟，就能找到他的生咖
            </h2>
            <ol className={stepList}>
              {steps.map((step, i) => (
                <li key={step.title} className={stepItem}>
                  <span className={stepNumber} aria-hidden="true">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className={stepTitle}>{step.title}</h3>
                    <p className={sectionDesc}>{step.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </FadeIn>

        <hr className={divider} />

        <FadeIn delay={100}>
          <section className={section} aria-labelledby="about-host">
            <h2 id="about-host" className={sectionTitle}>
              給正在籌辦生咖的你
            </h2>
            <div className={paragraphGap}>
              <p className={hostQuote}>
                粉絲走進門驚呼、露出笑容的那一刻，就是主辦最幸福的那一刻。
                <br />
                STELLAR 做的事，就是讓這兩個人在那扇門口相遇。
              </p>
              <p className={sectionDesc}>
                把生咖的宣傳貼文私訊給我們，我們會幫你放上平台；你也可以自己投稿。讓更多人看到你舉辦的生日應援！
              </p>
            </div>
            <div className={hostActions}>
              <Link href="/submit-event" className={outlineButton}>
                馬上去投稿
              </Link>
              <ExternalLink
                href="https://www.threads.com/@_stellar.tw"
                platform="threads"
                eventPage="about"
                contentId="stellar_threads"
                className={textLink}
              >
                Threads 私訊 @_stellar.tw
              </ExternalLink>
            </div>
          </section>
        </FadeIn>

        <section className={finalCta} aria-labelledby="about-cta">
          <h2 id="about-cta" className={sectionTitle}>
            此時此刻，我的本命在哪裡有生咖？
          </h2>
          <Link href="/" className={primaryButton}>
            馬上搜尋
          </Link>
        </section>
      </div>
    </main>
  );
}
