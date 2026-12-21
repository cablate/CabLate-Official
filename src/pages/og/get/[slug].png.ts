/**
 * 訂閱禮領取頁 /get/<slug>/ 的連結預覽封面（1200×630 PNG）。
 * 貼到 Threads、FB、LINE 時一眼看出：免費、形式、書名、解決什麼問題，右邊是檔案真的封面。
 * 字全部來自 src/config/offers.ts（name、format 與 og 區塊），這裡不寫文案。
 */
import type { APIRoute, GetStaticPaths } from 'astro';
import fs from 'node:fs';
import path from 'node:path';
import satori from 'satori';
import sharp from 'sharp';
import { offers, type Offer } from '../../../config/offers';

export const prerender = true;

export const getStaticPaths: GetStaticPaths = () =>
  offers.filter((offer) => offer.og).map((offer) => ({ params: { slug: offer.slug }, props: { offer } }));

const fontData = fs.readFileSync(path.join(process.cwd(), 'assets', 'fonts', 'NotoSansTC-Bold.ttf'));
const backgroundData = fs.readFileSync(
  path.join(process.cwd(), 'public', 'images', 'concept', 'ai-coaching-editorial-background-v1.webp')
);
const fonts = [{ name: 'Noto Sans TC', data: fontData.buffer as ArrayBuffer, weight: 700 as const, style: 'normal' as const }];

const ink = '#17233d';
const muted = '#596174';
const accent = '#1f4e79';
const accentSoft = '#d48a4e';
const PANEL_W = 760;
const COVER_W = 360;
const COVER_H = 510;

const div = (style: Record<string, unknown>, children?: unknown) => ({ type: 'div', props: { style, children } });

export const GET: APIRoute = async ({ props }) => {
  const { offer } = props as { offer: Offer & { og: NonNullable<Offer['og']> } };
  const [mainTitle, subTitle] = offer.name.replace(/^《|》$/g, '').split('：');

  const text = await satori(
    div(
      { width: '1200px', height: '630px', display: 'flex', padding: '38px 0 38px 40px', color: ink, fontFamily: 'Noto Sans TC' },
      div(
        {
          width: `${PANEL_W}px`,
          height: '554px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '40px 48px 34px',
        },
        [
          div({ display: 'flex', alignItems: 'center' }, [
            div(
              { display: 'flex', padding: '10px 22px 11px', borderRadius: '999px', background: accent, color: '#ffffff', fontSize: '30px' },
              offer.og.badge
            ),
            div({ marginLeft: '18px', color: accent, fontSize: '26px' }, offer.format),
          ]),
          div({ display: 'flex', flexDirection: 'column' }, [
            // 面板內寬約 664px：書名超過 8 個字就縮字級，避免最後一個字自己掉到第二行
            div({ fontSize: `${Math.min(80, Math.floor(630 / mainTitle.length))}px`, lineHeight: 1.1, letterSpacing: '-2.4px' }, mainTitle),
            ...(subTitle ? [div({ marginTop: '10px', color: accent, fontSize: '36px' }, subTitle)] : []),
            div({ marginTop: '26px', color: muted, fontSize: '27px', lineHeight: 1.45 }, offer.og.audience),
          ]),
          div({ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#6d6a66', fontSize: '22px' }, [
            div({ display: 'flex', alignItems: 'center' }, [
              div({ width: '9px', height: '9px', marginRight: '10px', borderRadius: '999px', background: accentSoft }),
              div({}, offer.og.footer),
            ]),
            div({}, 'cablate.com'),
          ]),
        ]
      )
    ) as Parameters<typeof satori>[0],
    { width: 1200, height: 630, fonts }
  );

  const background = await sharp(backgroundData).resize(1200, 630, { fit: 'cover' }).png().toBuffer();
  const glass = await sharp(background)
    .extract({ left: 40, top: 38, width: PANEL_W, height: 554 })
    .blur(6)
    .composite([
      {
        input: Buffer.from(
          `<svg width="${PANEL_W}" height="554"><rect x="1" y="1" width="${PANEL_W - 2}" height="552" rx="29" fill="#fbf7ef" fill-opacity="0.55" stroke="#ffffff" stroke-opacity="0.9" stroke-width="2"/></svg>`
        ),
      },
      {
        input: Buffer.from(`<svg width="${PANEL_W}" height="554"><rect width="${PANEL_W}" height="554" rx="30" fill="white"/></svg>`),
        blend: 'dest-in',
      },
    ])
    .png()
    .toBuffer();

  const coverMask = Buffer.from(
    `<svg width="${COVER_W}" height="${COVER_H}"><rect width="${COVER_W}" height="${COVER_H}" rx="10" fill="white"/></svg>`
  );
  const cover = await sharp(fs.readFileSync(path.join(process.cwd(), 'public', offer.og.cover)))
    .resize(COVER_W, COVER_H, { fit: 'cover', position: 'top' })
    .composite([{ input: coverMask, blend: 'dest-in' }])
    .png()
    .toBuffer();
  const coverShadow = await sharp(
    Buffer.from(
      `<svg width="${COVER_W + 60}" height="${COVER_H + 60}"><rect x="30" y="38" width="${COVER_W}" height="${COVER_H}" rx="12" fill="#1b2340" fill-opacity="0.34"/></svg>`
    )
  )
    .blur(14)
    .png()
    .toBuffer();
  const coverLeft = 40 + PANEL_W + Math.round((1200 - 40 - PANEL_W - COVER_W) / 2);
  const coverTop = Math.round((630 - COVER_H) / 2);

  const png = await sharp({ create: { width: 1200, height: 630, channels: 4, background: '#f5f0e6' } })
    .composite([
      { input: background, left: 0, top: 0 },
      { input: glass, left: 40, top: 38 },
      { input: Buffer.from(text), left: 0, top: 0 },
      { input: coverShadow, left: coverLeft - 30, top: coverTop - 30 },
      { input: cover, left: coverLeft, top: coverTop },
    ])
    .png({ compressionLevel: 9 })
    .toBuffer();

  return new Response(new Uint8Array(png), {
    headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=31536000, immutable' },
  });
};
