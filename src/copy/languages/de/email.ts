// German copy from docs/translations/de/copy/email.md.

import { layoutCopy } from './layout.ts';

export const emailCopy = {
  senderName: 'Valstara',
  wordmark: layoutCopy.siteName,
  footer: {
    legalLine: layoutCopy.legalLine,
    supportEmail: layoutCopy.supportEmail,
  },
  seed: {
    subject: (marker: string) => `Valstara-Zustelltest ${marker}`,
    text: (marker: string) =>
      `Valstara-Zustelltest ${marker}. Dieses Postfach dient der Überwachung der Zustellung.`,
    broadcastText: (marker: string, url: string) =>
      `Valstara-Rundmailtest ${marker}. Link: ${url}`,
    broadcastHtml: (marker: string, url: string) =>
      `<p>Valstara-Rundmailtest ${marker}.</p><a href="${url}">Valstara</a>`,
  },
  unsubscribe: 'Abmelden',
  status: 'Deinen Status ansehen',
  rules: 'Die Teilnahmebedingungen lesen',
  logoAlt: 'Valstara',
  verify: {
    subject: 'Bestätige deine E-Mail-Adresse für die Valstara-Warteliste',
    preheader:
      'Bestätige deine E-Mail-Adresse, um deinen Platz auf der Warteliste zu sichern.',
    firstLine: 'Bestätige deine E-Mail-Adresse',
    body: 'Du möchtest mit dieser E-Mail-Adresse auf die Warteliste von Valstara. Bestätige sie, um deinen Platz zu sichern.',
    ignore:
      'Der Link ist 7 Tage gültig. Wenn du dich nicht angemeldet hast, kannst du diese E-Mail ignorieren.',
    action: 'E-Mail-Adresse bestätigen',
  },
  reminder: {
    subject: 'Dein Platz auf der Valstara-Warteliste ist noch nicht bestätigt',
    preheader:
      'Bestätige deine E-Mail-Adresse, um auf die Warteliste zu kommen.',
    firstLine: 'Deine E-Mail-Adresse ist noch nicht bestätigt',
    body: 'Du hast angefangen, dich auf die Warteliste von Valstara einzutragen, aber deine E-Mail-Adresse ist noch nicht bestätigt. Dein Platz zählt erst, wenn du sie bestätigst.',
    ignore:
      'Wenn du dich nicht angemeldet hast, kannst du diese E-Mail ignorieren.',
    action: 'E-Mail-Adresse bestätigen',
  },
  welcome: {
    subject: 'Du bist auf der Valstara-Warteliste',
    preheader: 'Dein Platz ist bestätigt. Hier ist dein Einladungslink.',
    firstLine: 'Du bist auf der Warteliste',
    body: 'Deine E-Mail-Adresse ist bestätigt, und dein Platz auf der Warteliste von Valstara ist gesichert.',
    earlyAccessNotYet: (remaining: number) =>
      `Der Vorabzugang startet am 12. September 2027. Lade ${remaining} ${remaining === 1 ? 'Freund' : 'Freunde'} ein, um ihn zu bekommen.`,
    referral: (maximumPercent: number) =>
      `Jeder Freund, der sich über deinen Einladungslink anmeldet und seine E-Mail-Adresse bestätigt, zählt als Empfehlung. Empfehlungen bringen dir außerdem Gutscheine mit bis zu ${maximumPercent}\u00a0% zusätzlichem Rabatt. Einen Gutschein kannst du nutzen, sobald ein eingeladener Freund seine erste Bestellung aufgibt.`,
    referralLabel: 'Dein Einladungslink',
    giveaway: (entries: number, drawDate: string) =>
      `Außerdem hast du ${entries} ${entries === 1 ? 'Los' : 'Lose'} im Gewinnspiel. Die Ziehung ist am ${new Date(`${drawDate} UTC`).toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}.`,
    status:
      'Auf deiner Statusseite siehst du deine Empfehlungen und Belohnungen, sobald sie eingehen.',
    referredByMember:
      'Du bist dabei, weil dich ein Freund eingeladen hat. Wenn du das auch tun möchtest, ist hier dein eigener Link.',
  },
  statusLink: {
    subject: 'Dein Statuslink von Valstara',
    preheader: 'Öffne deine Statusseite für die Warteliste.',
    firstLine: 'Dein Statuslink',
    body: 'Hier ist der Link, den du angefordert hast. Er öffnet deine Statusseite, auf der du deine Empfehlungen und Belohnungen siehst.',
    ignore:
      'Der Link ist 30 Tage gültig. Wenn du ihn nicht angefordert hast, kannst du diese E-Mail ignorieren.',
  },
  winner: {
    subject: 'Du wurdest im Valstara-Gewinnspiel gezogen',
    preheader:
      'Bestätige vor Ablauf der Frist, dass du teilnahmeberechtigt bist, um deinen Preis zu erhalten.',
    firstLine: 'Du wurdest im Gewinnspiel gezogen',
    body: 'Dein Los wurde im Gewinnspiel von Valstara gezogen. Bevor wir dir den Preis zusprechen können, musst du bestätigen, dass du mindestens 18 Jahre alt bist, und uns dein Wohnsitzland nennen.',
    deadline: (date: Date) =>
      `Bitte antworte bis zum ${date.toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}, ${date.toISOString().slice(11, 16)} UTC. Wenn wir bis dahin nichts von dir hören, geht der Preis an das nächste gezogene Los.`,
    action: 'Teilnahmeberechtigung bestätigen',
  },
  weekly: {
    subject: 'Dein wöchentliches Update zur Valstara-Warteliste',
    preheader: 'Die Rangliste dieser Woche nach bestätigten Empfehlungen.',
    firstLine: 'Hier ist das Update dieser Woche zur Valstara-Warteliste.',
    leaderboardHeading: 'Die besten 10 nach bestätigten Empfehlungen',
    snapshotAsOf: (asOf: string) => `Rangliste, Stand ${asOf}.`,
    empty: 'Auf der Rangliste stehen noch keine bestätigten Empfehlungen.',
    entry: (rank: number, handle: string, count: number) =>
      `${rank}. ${handle}: ${count} bestätigte ${count === 1 ? 'Empfehlung' : 'Empfehlungen'}`,
    noteHeading: 'Eine Nachricht vom Gründer:',
  },
} as const;
