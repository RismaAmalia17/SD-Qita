import './e2e';

let scenarioIdx = 0;

function slugifyTitle(title) {
  return String(title || 'scenario')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 52);
}

beforeEach(() => {
  scenarioIdx += 1;
});

afterEach(function () {
  const test = this.currentTest;
  if (!test || test.state !== 'passed') {
    return;
  }
  const num = String(scenarioIdx).padStart(2, '0');
  const slug = slugifyTitle(test.title);
  cy.screenshot(`tc-${num}-${slug}-PASSED`, { capture: 'runner', overwrite: true });
});
