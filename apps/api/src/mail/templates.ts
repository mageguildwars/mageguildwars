export const verificationMail = (link: string) => ({
  subject: 'Potwierdź adres e-mail w MageGuildWars',
  text: [
    'Cześć!',
    '',
    'Aby dokończyć zakładanie konta w MageGuildWars, potwierdź swój adres:',
    link,
    '',
    'Link jest ważny 24 godziny i działa tylko raz.',
    'Jeśli to nie Ty zakładasz konto, zignoruj tę wiadomość.',
  ].join('\n'),
});

export const passwordResetMail = (link: string) => ({
  subject: 'Ustaw nowe hasło w MageGuildWars',
  text: [
    'Cześć!',
    '',
    'Otrzymaliśmy prośbę o zmianę hasła. Nowe hasło ustawisz tutaj:',
    link,
    '',
    'Link jest ważny 1 godzinę i działa tylko raz. Zmiana hasła wyloguje Cię ze wszystkich urządzeń.',
    'Jeśli to nie Ty prosisz o zmianę, zignoruj tę wiadomość. Hasło pozostanie bez zmian.',
  ].join('\n'),
});
