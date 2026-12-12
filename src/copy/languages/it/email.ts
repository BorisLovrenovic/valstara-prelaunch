// Italian copy from docs/translations/it/copy/email.md.

import { layoutCopy } from './layout.ts';

export const emailCopy = {
  senderName: 'Valstara',
  wordmark: layoutCopy.siteName,
  footer: {
    legalLine: layoutCopy.legalLine,
    supportEmail: layoutCopy.supportEmail,
  },
  seed: {
    subject: (marker: string) => `Test di consegna Valstara ${marker}`,
    text: (marker: string) =>
      `Test di consegna Valstara ${marker}. Usiamo questa casella per controllare la consegna delle email.`,
    broadcastText: (marker: string, url: string) =>
      `Test di invio Valstara ${marker}. Link: ${url}`,
    broadcastHtml: (marker: string, url: string) =>
      `<p>Test di invio Valstara ${marker}.</p><a href="${url}">Valstara</a>`,
  },
  unsubscribe: "Annulla l'iscrizione",
  status: 'Vedi il tuo stato',
  rules: 'Leggi il regolamento del giveaway',
  logoAlt: 'Valstara',
  verify: {
    subject: "Conferma la tua email per la lista d'attesa di Valstara",
    preheader:
      "Conferma il tuo indirizzo email per tenerti il posto nella lista d'attesa.",
    firstLine: 'Conferma il tuo indirizzo email',
    body: "Hai chiesto di entrare nella lista d'attesa di Valstara con questo indirizzo email. Confermalo per tenerti il posto.",
    ignore:
      'Il link vale 7 giorni. Se non hai fatto tu la richiesta, puoi ignorare questa email.',
    action: "Conferma l'indirizzo email",
  },
  reminder: {
    subject:
      "Il tuo posto nella lista d'attesa di Valstara non è ancora confermato",
    preheader:
      "Conferma il tuo indirizzo email per entrare nella lista d'attesa.",
    firstLine: 'Il tuo indirizzo email non è ancora confermato',
    body: "Hai iniziato a entrare nella lista d'attesa di Valstara, ma il tuo indirizzo email non è confermato. Il tuo posto conta solo dopo la conferma.",
    ignore: 'Se non hai fatto tu la richiesta, puoi ignorare questa email.',
    action: "Conferma l'indirizzo email",
  },
  welcome: {
    subject: "Sei nella lista d'attesa di Valstara",
    preheader: 'Il tuo posto è confermato. Ecco il tuo link di invito.',
    firstLine: "Sei nella lista d'attesa",
    body: "Il tuo indirizzo email è confermato e il tuo posto nella lista d'attesa di Valstara è salvato.",
    earlyAccessNotYet: (remaining: number) =>
      `L'accesso anticipato apre il 12 settembre 2027. Invita ${remaining} ${remaining === 1 ? 'persona amica' : 'persone amiche'} per ottenerlo.`,
    referral: (maximumPercent: number) =>
      `Ogni persona amica che si iscrive con il tuo link di invito e conferma la sua email conta come un invito. Gli inviti ti fanno guadagnare anche coupon fino al ${maximumPercent}% di sconto in più. Puoi usare un coupon quando una persona che hai invitato fa il suo primo ordine.`,
    referralLabel: 'Il tuo link di invito',
    giveaway: (entries: number, drawDate: string) =>
      `Hai anche ${entries} ${entries === 1 ? 'partecipazione' : 'partecipazioni'} al giveaway. L'estrazione è il ${new Date(`${drawDate} UTC`).toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}.`,
    status:
      'La tua pagina di stato mostra i tuoi inviti e i tuoi premi man mano che arrivano.',
    referredByMember:
      "Sei qui grazie all'invito di una persona amica. Se vuoi fare lo stesso, ecco il tuo link.",
  },
  statusLink: {
    subject: 'Il tuo link di stato Valstara',
    preheader: "Apri la tua pagina di stato nella lista d'attesa.",
    firstLine: 'Il tuo link di stato',
    body: 'Ecco il link che hai chiesto. Apre la tua pagina di stato, dove vedi i tuoi inviti e i tuoi premi.',
    ignore:
      "Il link vale 30 giorni. Se non l'hai chiesto tu, puoi ignorare questa email.",
  },
  winner: {
    subject: 'La tua partecipazione è stata estratta nel giveaway di Valstara',
    preheader:
      'Conferma di avere i requisiti entro la scadenza per ricevere il premio.',
    firstLine: 'La tua partecipazione è stata estratta',
    body: 'La tua partecipazione è stata estratta nel giveaway di Valstara. Prima di assegnarti il premio, devi confermare di avere almeno 18 anni e indicarci il tuo paese di residenza.',
    deadline: (date: Date) =>
      `Rispondi entro il ${date.toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}, ore ${date.toISOString().slice(11, 16)} UTC. Se non riceviamo una tua risposta entro quel momento, il premio passa alla partecipazione estratta dopo.`,
    action: 'Conferma i requisiti',
  },
  weekly: {
    subject:
      "Il tuo aggiornamento settimanale dalla lista d'attesa di Valstara",
    preheader: 'La classifica della settimana per inviti confermati.',
    firstLine:
      "Ecco l'aggiornamento di questa settimana dalla lista d'attesa di Valstara.",
    leaderboardHeading: 'I primi 10 per inviti confermati',
    snapshotAsOf: (asOf: string) => `Classifica aggiornata a: ${asOf}.`,
    empty: 'In classifica non ci sono ancora inviti confermati.',
    entry: (rank: number, handle: string, count: number) =>
      `${rank}. ${handle}: ${count} ${count === 1 ? 'invito confermato' : 'inviti confermati'}`,
    noteHeading: 'Due righe da chi ha fondato Valstara:',
  },
} as const;
