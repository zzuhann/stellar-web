import Image from 'next/image';
import { css } from '@/styled-system/css';

// Geometry lives in a 343×300 box (the 375px phone content width) and scales with the container.
const BOX_W = 343;
const BOX_H = 300;
const FRAME_PADDING = 4;

const photos = [
  { src: '/about/latte-art.jpg', alt: '生咖飲料上的熊熊拉花', x: 54, y: 56, size: 92, rotate: -3 },
  {
    src: '/about/cup-sleeve-goods.jpg',
    alt: '生咖特典：杯套、徽章與小卡',
    x: 236,
    y: 66,
    size: 80,
    rotate: 2,
  },
  {
    src: '/about/birthday-poster.jpg',
    alt: '牆上的手繪生日海報',
    x: 282,
    y: 236,
    size: 84,
    rotate: -2,
  },
  { src: '/about/support-table.jpg', alt: '擺滿應援物的桌面', x: 70, y: 234, size: 92, rotate: 3 },
];

// Each segment stops short of the photo frames so no line slides under a photo.
const lines = [
  'M111.9 64.4 Q 131.6 62.7, 150.0 70.0',
  'M150.0 70.0 Q 167.2 73.3, 184.0 68.4',
  'M252.0 117.6 Q 260.9 132.6, 262.0 150.0',
  'M262.0 150.0 Q 261.9 167.0, 269.5 182.2',
  'M228.1 243.3 Q 203.8 252.6, 178.0 250.0',
  'M178.0 250.0 Q 153.8 240.3, 127.9 242.6',
];

// Stars sit on the line's turning points and are filled so the line never shows through them.
const stars = [
  '150.3,58.4 151.6,66.0 158.5,61.5 154.0,68.4 161.5,69.6 154.0,71.6 159.0,78.4 151.5,73.9 149.6,81.7 148.5,74.1 141.9,78.1 146.0,71.7 138.3,70.1 146.3,68.5 141.6,61.6 148.4,66.3',
  '262.3,140.6 263.1,147.1 268.7,143.5 265.0,148.7 271.1,150.1 265.0,151.2 268.4,156.3 263.1,153.1 262.0,159.4 260.8,153.0 256.1,156.3 259.1,151.3 253.1,149.8 259.0,148.8 255.6,144.0 260.7,147.1',
  '178.0,240.3 179.4,246.7 184.9,242.6 181.2,248.8 187.8,249.8 181.5,251.4 185.3,257.3 179.5,253.3 177.7,260.1 176.6,253.3 171.0,257.4 174.6,251.4 168.2,250.3 174.5,248.6 171.0,242.6 176.7,246.6',
];

const rays = [
  'M159.2 56.9 L 162.0 52.8',
  'M140.8 56.9 L 138.0 52.8',
  'M159.2 83.1 L 162.0 87.2',
  'M140.8 83.1 L 138.0 87.2',
];

const container = css({
  position: 'relative',
  width: '100%',
  maxWidth: '480px',
  alignSelf: 'center',
  aspectRatio: `${BOX_W} / ${BOX_H}`,
  marginY: '2',
});

const frame = css({
  position: 'absolute',
  padding: '1',
  background: 'color.background.primary',
  borderRadius: 'radius.md',
  boxShadow: 'shadow.md',
});

const photo = css({
  display: 'block',
  width: '100%',
  height: 'auto',
  borderRadius: '3px',
});

const overlay = css({
  position: 'absolute',
  inset: '0',
  width: '100%',
  height: '100%',
  overflow: 'visible',
  pointerEvents: 'none',
  fill: 'none',
  stroke: 'color.primary',
  strokeWidth: '1.6',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
});

const starShape = css({ fill: 'color.background.primary' });

const pct = (value: number, total: number) => `${(value / total) * 100}%`;

export default function PhotoConstellation() {
  return (
    <div className={container}>
      {photos.map((p) => (
        <div
          key={p.src}
          className={frame}
          style={{
            left: pct(p.x - p.size / 2 - FRAME_PADDING, BOX_W),
            top: pct(p.y - p.size / 2 - FRAME_PADDING, BOX_H),
            width: pct(p.size + FRAME_PADDING * 2, BOX_W),
            transform: `rotate(${p.rotate}deg)`,
          }}
        >
          <Image
            src={p.src}
            alt={p.alt}
            width={480}
            height={480}
            sizes="(min-width: 640px) 140px, 30vw"
            className={photo}
          />
        </div>
      ))}
      <svg className={overlay} viewBox={`0 0 ${BOX_W} ${BOX_H}`} aria-hidden="true">
        {lines.map((d) => (
          <path key={d} d={d} vectorEffect="non-scaling-stroke" />
        ))}
        {stars.map((points) => (
          <polygon
            key={points}
            points={points}
            className={starShape}
            vectorEffect="non-scaling-stroke"
          />
        ))}
        {rays.map((d) => (
          <path key={d} d={d} strokeWidth="1.1" vectorEffect="non-scaling-stroke" />
        ))}
      </svg>
    </div>
  );
}
