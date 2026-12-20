import { join } from 'node:path';

import { checkSvgLogo } from '../../content/provider-showcase.ts';

// VAL-2 (December 2026): a logo the price pages show for a tracked service
// the landing does not carry. The landing's logos are the launch showcase
// (P8, src/content/provider-showcase.json), and a service off the launch
// list, such as Perplexity since 25 November, keeps its price pages and
// shows its logo there alone. Each mark is founder-supplied and meets the
// showcase's file rules; a landing logo always wins over a price mark.

export interface PriceMark {
  service_id: string;
  name: string;
  logo: string;
  confirmation: { name: string; date: string };
  source:
    { kind: 'founder-supplied'; date: string } | { kind: 'url'; url: string };
}

const markDirectory = join(process.cwd(), 'public/images/price-marks');
const markPath = /^\/images\/price-marks\/[a-z0-9-]+\.svg$/u;
const isoDate = /^\d{4}-\d{2}-\d{2}$/u;

function text(value: unknown, label: string): string {
  if (typeof value !== 'string' || value.trim() === '')
    throw new Error(`${label} is required`);
  return value;
}

/**
 * The committed price marks, checked: each names a catalogue service the
 * landing's logo map does not, once, with a safe same-origin SVG, a
 * confirmation and a source.
 */
export async function validatePriceMarks(
  input: unknown,
  {
    serviceIds,
    landingLogos,
    directory = markDirectory,
  }: {
    serviceIds: readonly string[];
    landingLogos: Readonly<Record<string, string>>;
    directory?: string;
  },
): Promise<PriceMark[]> {
  if (!Array.isArray(input)) throw new Error('Price marks must be an array');
  const seen = new Set<string>();
  for (const [index, item] of input.entries()) {
    if (typeof item !== 'object' || item === null || Array.isArray(item))
      throw new Error(`Price mark ${index} must be an object`);
    const entry = item as Record<string, unknown>;
    const serviceId = text(entry.service_id, 'service_id');
    if (!serviceIds.includes(serviceId))
      throw new Error(
        `Price mark for a service the catalogue lacks: ${serviceId}`,
      );
    if (Object.hasOwn(landingLogos, serviceId))
      throw new Error(
        `Price mark for a service the landing already shows: ${serviceId}`,
      );
    if (seen.has(serviceId))
      throw new Error(`Duplicate price mark: ${serviceId}`);
    seen.add(serviceId);
    const name = text(entry.name, 'name');
    const logo = text(entry.logo, 'logo');
    if (!markPath.test(logo))
      throw new Error(`Invalid price mark path: ${name}`);
    await checkSvgLogo(
      join(directory, logo.slice('/images/price-marks/'.length)),
      name,
    );
    const confirmation = entry.confirmation as
      Record<string, unknown> | undefined;
    text(confirmation?.name, 'confirmation.name');
    if (!isoDate.test(text(confirmation?.date, 'confirmation.date')))
      throw new Error(`Invalid confirmation date: ${name}`);
    const source = entry.source as Record<string, unknown> | undefined;
    if (source?.kind === 'founder-supplied') {
      if (!isoDate.test(text(source.date, 'source.date')))
        throw new Error(`Invalid source date: ${name}`);
    } else if (source?.kind === 'url') {
      if (!/^https:\/\//u.test(text(source.url, 'source.url')))
        throw new Error(`Invalid source URL: ${name}`);
    } else throw new Error(`Invalid logo source: ${name}`);
  }
  return input as PriceMark[];
}
