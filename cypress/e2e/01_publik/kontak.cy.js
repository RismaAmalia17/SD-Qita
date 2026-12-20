describe('Pengujian Halaman Kontak — Website SD Qita Purwokerto', () => {
  beforeEach(() => {
    cy.bersihkanSesi();
  });

  it('1-2 & 17. Membuka halaman Kontak (/kontak) dan memastikan HalamanKontak tampil', () => {
    cy.visit('/');
    // Periksa apakah navbar memiliki tautan internal ke /kontak
    cy.get('.navigasi-desktop').contains('a', 'Kontak').should('be.visible');

    // Akses langsung route /kontak sesuai skenario pengujian halaman Kontak
    cy.visit('/kontak');
    cy.url().should('include', '/kontak');
    cy.get('h1.judul-halaman-sub')
      .should('be.visible')
      .and('contain.text', 'Hubungi & Kunjungi SD Qita');
  });

  it('8 & 19. Tautan WhatsApp resmi pada menu Kontak mengarah ke 6287711555501 & bebas error JS', () => {
    const jsErrors = [];
    cy.on('window:before:load', (win) => {
      win.addEventListener('error', (e) => jsErrors.push(e.message));
    });

    cy.visit('/');
    cy.get('.navigasi-desktop')
      .contains('a', 'Kontak')
      .should('be.visible')
      .and('have.attr', 'href', 'https://wa.me/6287711555501')
      .and('have.attr', 'target', '_blank');

    cy.visit('/kontak');
    cy.wrap(jsErrors).should('have.length', 0);
  });
});
