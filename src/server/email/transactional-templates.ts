import { emailCopy } from '../../copy/email.ts';
import { referralLadderCopy } from '../../copy/referral-ladder.ts';
import { pageCopy } from '../languages/copy.ts';
import type { PageLanguage } from '../languages/routes.ts';
import { ladderPresentationFor } from '../referral/ladder-presentation.ts';
import type { ReferralStatus } from '../referral/status.ts';
import { presentPartnerWelcomePerk } from '../referral/partner-welcome-presentation.ts';
import { presentReferralStatus } from '../referral/status-presentation.ts';

import {
  renderEmailDocument,
  type EmailDocument,
  type EmailLink,
} from './template-layout.ts';
import { emailLayoutCopy, emailTemplates } from './template-copy.ts';
import type { TemplateRenderer } from './service.ts';

export interface TransactionalTemplateData {
  referralStatus(statusTokenId: string): Promise<ReferralStatus>;
  /**
   * E11.8-04: whether another member, not a partner, referred the member,
   * while `email.referred_welcome_line` is on; false while it is off.
   */
  memberReferral(statusTokenId: string): Promise<boolean>;
  entriesUnderRules(
    statusTokenId: string,
    rulesVersion: string,
  ): Promise<number>;
  /** The draw date a rules version publishes, as its article writes it. */
  drawDate(rulesVersion: string): Promise<string>;
  winnerDetails(
    awardId: string,
    statusTokenId: string,
  ): Promise<{ readonly deadline: Date; readonly rulesVersion: string }>;
}

export interface TransactionalTemplateDependencies {
  readonly baseUrl: string;
  readonly sendingDomain: string;
  readonly data: TransactionalTemplateData;
}

function reference(
  payload: Readonly<Record<string, unknown>>,
  name: string,
): string {
  const value = payload[name];
  if (typeof value !== 'string' || value === '') {
    throw new Error('email_template_reference_missing');
  }
  return value;
}

function rulesVersion(payload: Readonly<Record<string, unknown>>): string {
  const version = reference(payload, 'rules_version');
  if (!/^VAL-GW-[A-Z0-9]+-\d{8}-r[1-9]\d*$/u.test(version)) {
    throw new Error('email_template_rules_version_invalid');
  }
  return version;
}

function statusLink(baseUrl: string, token: string): string {
  const target = new URL('/me', baseUrl);
  target.searchParams.set('t', token);
  return target.toString();
}

function verifyLink(baseUrl: string, token: string): string {
  const target = new URL('/verify', baseUrl);
  target.searchParams.set('token', token);
  return target.toString();
}

// The rules page itself, never a version address: visitors see no version
// string (founder decision 2026-12-13). The entry still records its version.
function rulesLink(baseUrl: string): string {
  return new URL('/giveaway/rules', baseUrl).toString();
}

function awardLink(baseUrl: string, awardId: string, token: string): string {
  const target = new URL('/giveaway/award', baseUrl);
  target.searchParams.set('award', awardId);
  target.searchParams.set('t', token);
  return target.toString();
}

export function createTransactionalRenderers(
  dependencies: TransactionalTemplateDependencies,
): ReadonlyMap<string, TemplateRenderer> {
  const base = new URL(dependencies.baseUrl);
  const from = `${emailCopy.senderName} <hello@${dependencies.sendingDomain}>`;
  const render = (
    document: EmailDocument,
    email: string,
    unsubscribePageUrl: string,
    language: PageLanguage | undefined,
  ) =>
    renderEmailDocument({
      document,
      from,
      to: email,
      unsubscribePageUrl,
      language,
    });
  const link = (label: string, url: string): EmailLink => ({ label, url });

  const confirmation =
    (
      read: (language?: PageLanguage) => {
        readonly subject: string;
        readonly preheader: string;
        readonly firstLine: string;
        readonly body: string;
        readonly ignore: string;
        readonly action: string;
      },
    ): TemplateRenderer['render'] =>
    async ({ email, payload, token, unsubscribePageUrl, language }) => {
      const copy = read(language);
      const verifyToken = await token(reference(payload, 'token_id'));
      return render(
        {
          subject: copy.subject,
          preheader: copy.preheader,
          heading: copy.firstLine,
          paragraphs: [copy.body, copy.ignore],
          links: [link(copy.action, verifyLink(base.origin, verifyToken))],
        },
        email,
        unsubscribePageUrl,
        language,
      );
    };
  const verification: TemplateRenderer = {
    kind: 'transactional',
    render: confirmation(emailTemplates.verification_test),
  };
  const reminder: TemplateRenderer = {
    kind: 'transactional',
    render: confirmation(emailTemplates.verification_reminder),
  };
  // Founder decision 2026-12-12: the welcome says the place is saved, where
  // early access stands, and gives the referral link; it shows no figures. A
  // giveaway entry made at confirmation is one line here. No other email
  // reports entries; the status page shows them (founder decision
  // 2026-12-13).
  const welcome: TemplateRenderer = {
    kind: 'transactional',
    async render({ email, payload, token, unsubscribePageUrl, language }) {
      const labels = emailLayoutCopy(language);
      const copy = emailTemplates.welcome(language);
      const statusTokenId = reference(payload, 'status_token_id');
      const version =
        payload.rules_version === undefined ? null : rulesVersion(payload);
      const [status, statusToken, memberReferral, giveaway] = await Promise.all(
        [
          dependencies.data.referralStatus(statusTokenId),
          token(statusTokenId),
          dependencies.data.memberReferral(statusTokenId),
          version === null
            ? null
            : Promise.all([
                dependencies.data.entriesUnderRules(statusTokenId, version),
                dependencies.data.drawDate(version),
              ]),
        ],
      );
      const ladder = pageCopy(language, 'referral-ladder', {
        referralLadderCopy,
      }).referralLadderCopy;
      const perk = presentPartnerWelcomePerk(
        status.partnerWelcomePerk,
        ladder.partnerWelcome,
      );
      const configuration = ladderPresentationFor(language);
      const view = presentReferralStatus(status, configuration);
      // A partner-referred member keeps only the partner line (E11.8-04).
      const lead =
        memberReferral && perk === null ? copy.referredByMember : undefined;
      const earlyAccess =
        perk !== null
          ? perk.lead + (perk.code ?? '') + perk.benefits
          : view.earlyAccess.inWaveOne
            ? `${view.earlyAccess.line} ${view.earlyAccess.timing}`
            : copy.earlyAccessNotYet(view.earlyAccess.remaining);
      const entries =
        giveaway !== null && Number.isInteger(giveaway[0]) && giveaway[0] > 0
          ? giveaway
          : null;
      return render(
        {
          subject: copy.subject,
          preheader: copy.preheader,
          heading: copy.firstLine,
          paragraphs: [
            copy.body,
            earlyAccess,
            copy.referral(configuration.ladder.maximumPercent),
          ],
          callout: {
            label: copy.referralLabel,
            value: status.referralLink,
            ...(lead === undefined ? {} : { lead }),
          },
          closing: [
            ...(entries === null ? [] : [copy.giveaway(...entries)]),
            copy.status,
          ],
          links: [
            link(labels.status, statusLink(base.origin, statusToken)),
            ...(entries === null || version === null
              ? []
              : [link(labels.rules, rulesLink(base.origin))]),
          ],
        },
        email,
        unsubscribePageUrl,
        language,
      );
    },
  };
  const status: TemplateRenderer = {
    kind: 'transactional',
    async render({ email, payload, token, unsubscribePageUrl, language }) {
      const labels = emailLayoutCopy(language);
      const copy = emailTemplates.status_link(language);
      const statusToken = await token(reference(payload, 'token_id'));
      return render(
        {
          subject: copy.subject,
          preheader: copy.preheader,
          heading: copy.firstLine,
          paragraphs: [copy.body, copy.ignore],
          links: [link(labels.status, statusLink(base.origin, statusToken))],
        },
        email,
        unsubscribePageUrl,
        language,
      );
    },
  };
  const winner: TemplateRenderer = {
    kind: 'transactional',
    async render({ email, payload, token, unsubscribePageUrl, language }) {
      const labels = emailLayoutCopy(language);
      const copy = emailTemplates.giveaway_winner(language);
      const awardId = reference(payload, 'award_id');
      const statusTokenId = reference(payload, 'token_id');
      const [details, statusToken] = await Promise.all([
        dependencies.data.winnerDetails(awardId, statusTokenId),
        token(statusTokenId),
      ]);
      return render(
        {
          subject: copy.subject,
          preheader: copy.preheader,
          heading: copy.firstLine,
          paragraphs: [copy.body, copy.deadline(details.deadline)],
          links: [
            link(copy.action, awardLink(base.origin, awardId, statusToken)),
            link(labels.rules, rulesLink(base.origin)),
          ],
        },
        email,
        unsubscribePageUrl,
        language,
      );
    },
  };
  return new Map([
    ['verification_test', verification],
    ['verification_reminder', reminder],
    ['welcome', welcome],
    ['status_link', status],
    ['giveaway_winner', winner],
  ]);
}
