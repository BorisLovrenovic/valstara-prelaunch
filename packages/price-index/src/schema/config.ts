import { z } from 'zod';

import { duplicates } from './common.ts';
import { catalogueFileSchema } from './catalogue.ts';
import { iso4217Currencies, minorUnitExponent } from './iso4217.ts';
import { marketsFileSchema } from './markets.ts';
import { isDecimalAtExponent } from './price-record.ts';
import { valstaraPricesFileSchema } from './valstara-prices.ts';

// The three configuration files together, with the rules that span them.

export const configFiles = {
  markets: 'config/markets.json',
  catalogue: 'config/catalogue.json',
  valstaraPrices: 'config/valstara-prices.json',
} as const;

export type ConfigFileKey = keyof typeof configFiles;

export const configSetSchema = z
  .strictObject({
    markets: marketsFileSchema,
    catalogue: catalogueFileSchema,
    valstaraPrices: valstaraPricesFileSchema,
  })
  .superRefine((config, context) => {
    const markets = new Map(
      config.markets.markets.map((market) => [market.code, market]),
    );
    const services = new Map(
      config.catalogue.services.map((service) => [
        service.service_id,
        new Set(service.plans.map((plan) => plan.plan_id)),
      ]),
    );
    const catalogueServices = new Map(
      config.catalogue.services.map((service) => [service.service_id, service]),
    );

    config.valstaraPrices.prices.forEach((price, index) => {
      const path = ['valstaraPrices', 'prices', index];
      const plans = services.get(price.service_id);
      if (!plans) {
        context.addIssue({
          code: 'custom',
          message: `Valstara price for unknown service ${price.service_id}`,
          path,
        });
      } else if (!plans.has(price.plan_id)) {
        context.addIssue({
          code: 'custom',
          message: `Valstara price for unknown plan ${price.plan_id} of service ${price.service_id}`,
          path,
        });
      }

      const market = markets.get(price.market);
      if (!market) {
        context.addIssue({
          code: 'custom',
          message: `Valstara price for unknown market ${price.market}`,
          path,
        });
      } else if (market.currency !== price.currency) {
        context.addIssue({
          code: 'custom',
          message: `Valstara price in ${price.currency}, but market ${price.market} uses ${market.currency}`,
          path,
        });
      }

      // Written at its currency's exponent ("149.00" SEK), checked here so
      // an entry is refused whether or not its plan publishes today (D-034).
      // An unknown currency is the currency field's own issue.
      if (
        iso4217Currencies.has(price.currency) &&
        !isDecimalAtExponent(price.price_local, price.currency)
      ) {
        context.addIssue({
          code: 'custom',
          message: `Valstara price ${price.price_local} must be written at the minor-unit exponent of ${price.currency} (${minorUnitExponent(price.currency)} decimals)`,
          path,
        });
      }
    });

    // E11.9-04: a hero position goes to a launch service's entry, like for
    // like only, because the card has no room for the basis sentence a
    // longer term of a monthly plan needs (D-112 Q3 A and Q4 A).
    config.valstaraPrices.prices.forEach((price, index) => {
      if (price.hero === undefined) return;
      const path = ['valstaraPrices', 'prices', index];
      const service = catalogueServices.get(price.service_id);
      if (service === undefined) return;
      if (service.status !== 'launch') {
        context.addIssue({
          code: 'custom',
          message: `Valstara price hero position ${price.hero} is on ${price.service_id}, whose catalogue status is ${service.status}, not launch`,
          path,
        });
      }
      const plan = service.plans.find((item) => item.plan_id === price.plan_id);
      if (plan === undefined) return;
      const likeForLike =
        (plan.billing_period === 'month' && price.term_months === 1) ||
        (plan.billing_period === 'year' && price.term_months === 12);
      if (!likeForLike) {
        context.addIssue({
          code: 'custom',
          message: `Valstara price hero position ${price.hero} must be 1 month on a monthly plan or 12 months on a yearly plan, but ${price.service_id}/${price.plan_id} is billed per ${plan.billing_period} and the entry's term_months is ${price.term_months}`,
          path,
        });
      }
    });

    for (const position of duplicates(
      config.valstaraPrices.prices.flatMap((price) =>
        price.hero === undefined ? [] : [price.hero],
      ),
    )) {
      context.addIssue({
        code: 'custom',
        message: `duplicate Valstara price hero position ${position}`,
        path: ['valstaraPrices', 'prices'],
      });
    }

    for (const key of duplicates(
      config.valstaraPrices.prices.map(
        (price) =>
          `${price.service_id}/${price.plan_id}/${price.market}/${price.term_months}`,
      ),
    )) {
      context.addIssue({
        code: 'custom',
        message: `duplicate Valstara price for ${key} months`,
        path: ['valstaraPrices', 'prices'],
      });
    }
  });

export type ConfigSet = z.infer<typeof configSetSchema>;

export interface ConfigIssue {
  file: string;
  path: string;
  message: string;
}

/** Every rule violation in the three files, with the file it is in. */
export function configIssues(input: Record<ConfigFileKey, unknown>): {
  config?: ConfigSet;
  issues: ConfigIssue[];
} {
  const result = configSetSchema.safeParse(input);
  if (result.success) {
    return { config: result.data, issues: [] };
  }
  return {
    issues: result.error.issues.map((issue) => {
      const [key, ...rest] = issue.path;
      const file = configFiles[key as ConfigFileKey] ?? String(key);
      return {
        file,
        path: rest.map(String).join('.'),
        message: issue.message,
      };
    }),
  };
}
