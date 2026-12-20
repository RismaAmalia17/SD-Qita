// ***********************************************
// This example commands.js shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************
//
//
// -- This is a parent command --
// Cypress.Commands.add('login', (email, password) => { ... })
//
//
// -- This is a child command --
// Cypress.Commands.add('drag', { prevSubject: 'element'}, (subject, options) => { ... })
//
//
// -- This is a dual command --
// Cypress.Commands.add('dismiss', { prevSubject: 'optional'}, (subject, options) => { ... })
//
//
// Custom Commands Pengujian E2E Website SD Qita Purwokerto

Cypress.Commands.add('loginAdminApi', (identitas = 'admin', kata_sandi = 'admin123') => {
  cy.request({
    method: 'POST',
    url: '/api/login-admin',
    body: { identitas, kata_sandi },
  }).then((res) => {
    expect(res.status).to.eq(200);
    expect(res.body.sukses).to.eq(true);
    window.localStorage.setItem('sd_qita_token', res.body.token);
    window.localStorage.setItem('sd_qita_pengguna', JSON.stringify(res.body.pengguna));
  });
});

Cypress.Commands.add('loginSiswaApi', (identitas = 'Arif Udin', kata_sandi = 'siswa123') => {
  cy.request({
    method: 'POST',
    url: '/api/login-siswa',
    body: { identitas, kata_sandi },
  }).then((res) => {
    expect(res.status).to.eq(200);
    expect(res.body.sukses).to.eq(true);
    window.localStorage.setItem('sd_qita_token', res.body.token);
    window.localStorage.setItem('sd_qita_pengguna', JSON.stringify(res.body.pengguna));
  });
});

Cypress.Commands.add('bersihkanSesi', () => {
  window.localStorage.removeItem('sd_qita_token');
  window.localStorage.removeItem('sd_qita_pengguna');
});