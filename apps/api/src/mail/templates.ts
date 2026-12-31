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

export const emailChangeMail = (link: string) => ({
  subject: 'Potwierdź nowy adres e-mail w MageGuildWars',
  text: [
    'Cześć!',
    '',
    'Aby przypisać ten adres do swojego konta w MageGuildWars, potwierdź go tutaj:',
    link,
    '',
    'Link jest ważny 24 godziny i działa tylko raz. Do tego czasu konto działa na starym adresie.',
    'Jeśli to nie Ty zmieniasz adres, zignoruj tę wiadomość.',
  ].join('\n'),
});

export const emailChangedMail = () => ({
  subject: 'Adres e-mail Twojego konta w MageGuildWars został zmieniony',
  text: [
    'Cześć!',
    '',
    'Twoje konto w MageGuildWars ma od teraz inny adres e-mail. Na ten adres nie będziemy już pisać.',
    '',
    'Jeśli to nie Ty zmieniasz adres, napisz do Administracji.',
  ].join('\n'),
});

export const loginChangedMail = (login: string) => ({
  subject: 'Login Twojego konta w MageGuildWars został zmieniony',
  text: [
    'Cześć!',
    '',
    `Administracja zmieniła login Twojego konta. Od teraz logujesz się jako: ${login}`,
    '',
    'Hasło pozostaje bez zmian. Nadal możesz też logować się adresem e-mail.',
    'Jeśli masz pytania, napisz do Administracji.',
  ].join('\n'),
});
