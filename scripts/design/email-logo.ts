// Renders the email header lockups (founder decisions 2026-12-12 and
// 2026-12-13) from the committed brand file
// public/images/brand/valstara-stacked-on-dark.svg, laid out by
// src/server/email/email-logo.ts: the coral mark with the ink wordmark for the
// white header, and with the brand file's light wordmark for dark mode. Mail
// clients cannot show SVG, so each lockup is a PNG at three times its
// displayed size. Run it when the brand file changes and commit the result:
//   npx tsx scripts/design/email-logo.ts
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

import sharp from 'sharp';

import {
  emailLogoMarkBox,
  emailLogoParts,
  emailLogoPaths,
  emailLogoSize,
  emailLogoWordmarkBox,
} from '../../src/server/email/email-logo.ts';

const scale = 3;
// The site's --ink, the wordmark's colour in the light header
// (brand-lockup.astro fills it with currentColor).
const ink = '#101014';
// A white keyline around the ink wordmark. It disappears on the white header
// and keeps the wordmark legible where a mail app inverts the header to dark
// but leaves the image alone (Gmail's apps).
const keyline =
  'stroke="#FFFFFF" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"';

export function emailLogoSvg(
  brandSvg: string,
  scheme: 'light' | 'dark',
): string {
  const paths = [...brandSvg.matchAll(/<path\b[^>]*\/>/gu)].map(
    ([path]) => path,
  );
  const coral = (path: string) => /fill="#E8654A"/iu.test(path);
  const mark = paths.filter(coral);
  const brandWordmark = paths.filter((path) => !coral(path));
  const wordmark =
    scheme === 'dark'
      ? brandWordmark
      : brandWordmark.map((path) =>
          path.replace(/fill="#[0-9a-f]{6}"/iu, `fill="${ink}" ${keyline}`),
        );
  if (mark.length !== 3 || wordmark.length !== 8) {
    throw new Error(
      'The brand file no longer has the expected mark and wordmark.',
    );
  }
  if (scheme === 'light' && wordmark.some((path) => !path.includes(ink)))
    throw new Error('The brand file wordmark has no fill to recolour.');
  const part = (
    place: { x: number; y: number; width: number; height: number },
    box: typeof emailLogoMarkBox,
    content: readonly string[],
  ) =>
    `<svg x="${place.x}" y="${place.y}" width="${place.width}" height="${place.height}" viewBox="${box.x} ${box.y} ${box.width} ${box.height}">${content.join('')}</svg>`;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${emailLogoSize.width * scale}" height="${emailLogoSize.height * scale}" viewBox="0 0 ${emailLogoSize.width} ${emailLogoSize.height}">`,
    part(emailLogoParts.mark, emailLogoMarkBox, mark),
    part(emailLogoParts.wordmark, emailLogoWordmarkBox, wordmark),
    '</svg>',
  ].join('');
}

const entry = process.argv[1];
if (
  entry !== undefined &&
  import.meta.url === pathToFileURL(resolve(entry)).href
) {
  const brand = await readFile(
    resolve('public/images/brand/valstara-stacked-on-dark.svg'),
    'utf8',
  );
  for (const scheme of ['light', 'dark'] as const) {
    const png = await sharp(Buffer.from(emailLogoSvg(brand, scheme)))
      .png({ compressionLevel: 9 })
      .toBuffer();
    await writeFile(resolve(`public${emailLogoPaths[scheme]}`), png);
    process.stdout.write(
      `Wrote public${emailLogoPaths[scheme]} (${emailLogoSize.width}x${emailLogoSize.height} at ${scale}x, ${png.length} bytes)\n`,
    );
  }
}
