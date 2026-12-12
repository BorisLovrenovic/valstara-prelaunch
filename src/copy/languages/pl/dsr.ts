// Polish copy from docs/translations/pl/copy/dsr.md.

export const dsrCopy = {
  title: 'Twoje dane',
  description:
    'Poproś o kopię swoich danych lub usuń swój wpis na liście oczekujących.',
  export: {
    heading: 'Pobierz swoje dane',
    body: 'Potwierdź, aby pobrać dane przechowywane w związku z twoim wpisem na liście oczekujących.',
    button: 'Pobierz moje dane',
    subject: 'Twój link do pobrania danych z Valstara',
    preheader: 'Potwierdź prośbę o pobranie swoich danych.',
    emailHeading: 'Pobierz swoje dane',
    emailLine:
      'Otrzymaliśmy prośbę o kopię danych, które Valstara o tobie przechowuje.',
  },
  delete: {
    heading: 'Usuń swoje dane',
    body: 'Potwierdź, aby zatrzymać przetwarzanie twojego wpisu na liście oczekujących i poprosić o jego usunięcie. Polityka prywatności opisuje zachowywane zapisy dotyczące nagród, kopie zapasowe i logi doręczeń.',
    button: 'Poproś o usunięcie',
    subject: 'Potwierdź swoją prośbę o usunięcie danych z Valstara',
    preheader:
      'Potwierdź prośbę o usunięcie swojego wpisu z listy oczekujących.',
    emailHeading: 'Potwierdź prośbę o usunięcie danych',
    emailLine:
      'Otrzymaliśmy prośbę o usunięcie twojego wpisu na liście oczekujących Valstara.',
  },
  emailBody:
    'Kliknij przycisk poniżej, aby kontynuować. Link działa przez 24 godziny. Jeśli to nie twoja prośba, możesz zignorować tę wiadomość. Nic się nie zmieni.',
  accepted:
    'Jeśli ten adres ma wpis na liście oczekujących, wyślemy na niego e-mail z linkiem potwierdzającym.',
  pending:
    'Jeśli twoja prośba o usunięcie została potwierdzona, przetwarzanie zostało zatrzymane, a usuwanie danych trwa.',
  exportUsed:
    'Ten link został już użyty. Poproś o nowy link, jeśli potrzebujesz kolejnej kopii.',
  invalid:
    'Ten link jest niedostępny. Poproś o nowy link, podając swój adres e-mail.',
  unavailable:
    'Nie możemy teraz zrealizować tej prośby. Spróbuj ponownie za chwilę.',
  rateLimited: 'Zbyt wiele prób. Spróbuj ponownie za 15 minut.',
  challengeFailed: 'Nie udało się. Spróbuj ponownie.',
  request: 'Wyślij mi link potwierdzający',
  email: 'Adres e-mail',
  noJavaScript: 'Włącz JavaScript, aby poprosić o link potwierdzający.',
  privacy: 'Przeczytaj politykę prywatności',
} as const;
