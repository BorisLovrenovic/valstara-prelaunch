// Swedish copy from docs/translations/sv/copy/email.md.

import { layoutCopy } from './layout.ts';

export const emailCopy = {
  senderName: 'Valstara',
  wordmark: layoutCopy.siteName,
  footer: {
    legalLine: layoutCopy.legalLine,
    supportEmail: layoutCopy.supportEmail,
  },
  seed: {
    subject: (marker: string) => `Valstara leveranstest ${marker}`,
    text: (marker: string) =>
      `Valstara leveranstest ${marker}. Den här inkorgen används för att övervaka leveranser.`,
    broadcastText: (marker: string, url: string) =>
      `Valstara utskickstest ${marker}. Länk: ${url}`,
    broadcastHtml: (marker: string, url: string) =>
      `<p>Valstara utskickstest ${marker}.</p><a href="${url}">Valstara</a>`,
  },
  unsubscribe: 'Avregistrera dig',
  status: 'Se din status',
  rules: 'Läs reglerna för utlottningen',
  logoAlt: 'Valstara',
  verify: {
    subject: 'Bekräfta din e-postadress för Valstaras väntelista',
    preheader:
      'Bekräfta din e-postadress för att spara din plats på väntelistan.',
    firstLine: 'Bekräfta din e-postadress',
    body: 'Du bad om att gå med i Valstaras väntelista med den här e-postadressen. Bekräfta den för att spara din plats.',
    ignore:
      'Länken gäller i 7 dagar. Om du inte har anmält dig kan du strunta i det här mejlet.',
    action: 'Bekräfta e-postadressen',
  },
  reminder: {
    subject: 'Din plats på Valstaras väntelista är inte bekräftad än',
    preheader: 'Bekräfta din e-postadress för att gå med i väntelistan.',
    firstLine: 'Din e-postadress är inte bekräftad än',
    body: 'Du började gå med i Valstaras väntelista, men din e-postadress är inte bekräftad. Din plats räknas först när du har bekräftat den.',
    ignore: 'Om du inte har anmält dig kan du strunta i det här mejlet.',
    action: 'Bekräfta e-postadressen',
  },
  welcome: {
    subject: 'Du står på Valstaras väntelista',
    preheader: 'Din plats är bekräftad. Här är din värvningslänk.',
    firstLine: 'Du står på väntelistan',
    body: 'Din e-postadress är bekräftad och din plats på Valstaras väntelista är sparad.',
    earlyAccessNotYet: (remaining: number) =>
      `Tidig tillgång öppnar den 12 september 2027. Värva ${remaining} ${remaining === 1 ? 'vän' : 'vänner'} för att få den.`,
    referral: (maximumPercent: number) =>
      `Varje vän som går med via din värvningslänk och bekräftar sin e-postadress räknas som en värvning. Värvningar ger dig också kuponger med upp till ${maximumPercent}\u00a0% extra rabatt. Du kan använda en kupong när en värvad vän lägger sin första beställning.`,
    referralLabel: 'Din värvningslänk',
    giveaway: (entries: number, drawDate: string) =>
      `Du har också ${entries} ${entries === 1 ? 'lott' : 'lotter'} i utlottningen. Dragningen sker den ${new Date(`${drawDate} UTC`).toLocaleDateString('sv-SE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}.`,
    status:
      'På din statussida ser du dina värvningar och belöningar när de kommer in.',
    referredByMember:
      'Du gick med för att en vän bjöd in dig. Om du vill göra detsamma har du din egen länk här.',
  },
  statusLink: {
    subject: 'Din statuslänk från Valstara',
    preheader: 'Öppna din statussida för väntelistan.',
    firstLine: 'Din statuslänk',
    body: 'Här är länken du bad om. Den öppnar din statussida, där du ser dina värvningar och belöningar.',
    ignore:
      'Länken gäller i 30 dagar. Om du inte bad om den kan du strunta i det här mejlet.',
  },
  winner: {
    subject: 'Din lott drogs i Valstaras utlottning',
    preheader:
      'Bekräfta att du uppfyller villkoren före sista svarsdag för att få ditt pris.',
    firstLine: 'Din lott drogs i utlottningen',
    body: 'Din lott drogs i Valstaras utlottning. Innan vi kan dela ut ditt pris behöver du bekräfta att du är 18 år eller äldre och berätta vilket land du bor i.',
    deadline: (date: Date) =>
      `Svara senast den ${date.toLocaleDateString('sv-SE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })} kl. ${date.toISOString().slice(11, 16)} UTC. Om vi inte hör av dig till dess går priset till nästa lott som dras.`,
    action: 'Bekräfta att du uppfyller villkoren',
  },
  weekly: {
    subject: 'Din veckouppdatering från Valstaras väntelista',
    preheader: 'Veckans topplista efter bekräftade värvningar.',
    firstLine: 'Här är veckans uppdatering från Valstaras väntelista.',
    leaderboardHeading: 'Topp 10 efter bekräftade värvningar',
    snapshotAsOf: (asOf: string) => `Topplistan per ${asOf}.`,
    empty: 'Det finns inga bekräftade värvningar på topplistan än.',
    entry: (rank: number, handle: string, count: number) =>
      `${rank}. ${handle}: ${count} ${count === 1 ? 'bekräftad värvning' : 'bekräftade värvningar'}`,
    noteHeading: 'Några rader från grundaren:',
  },
} as const;
