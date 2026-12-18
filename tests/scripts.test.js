const test = require('node:test');
const assert = require('node:assert/strict');

const { parseGospelHtml } = require('../scripts/scrape-gospel');
const { formatGospelMessage, validateGospelData } = require('../scripts/send-telegram');

const GOSPEL_TEXT = 'Naquele tempo, Jesus subiu ao monte e começou a ensinar as multidões. '.repeat(6);

const validHtml = `
  <html>
    <body>
      <h1 class="liturgia-title">As Bem-Aventuranças</h1>
      <p class="evangelho-referencia">São Mateus 5, 1-12</p>
      <div class="evangelho-texto">
        <p>${GOSPEL_TEXT}</p>
        <p>Felizes os misericordiosos, porque alcançarão misericórdia.</p>
      </div>
      <div class="reflexao">Uma reflexão curta.</div>
    </body>
  </html>
`;

test('parseGospelHtml extracts normalized fields', () => {
  const gospel = parseGospelHtml(validHtml);

  assert.equal(gospel.title, 'As Bem-Aventuranças');
  assert.equal(gospel.reference, 'São Mateus 5, 1-12');
  assert.ok(gospel.text.startsWith('Naquele tempo, Jesus subiu ao monte'));
  assert.ok(gospel.text.includes('\n\nFelizes os misericordiosos'));
  assert.equal(gospel.reflection, 'Uma reflexão curta.');
});

test('parseGospelHtml rejects pages without the expected fields', () => {
  assert.throws(
    () => parseGospelHtml('<html><body><div class="evangelho-texto">' + GOSPEL_TEXT + '</div></body></html>'),
    /Scraped content invalid: reference/
  );
  assert.throws(
    () => parseGospelHtml('<html><body><p class="evangelho-referencia">João 3, 16</p></body></html>'),
    /Scraped content invalid: text/
  );
  assert.throws(
    () =>
      parseGospelHtml(
        '<html><body><p class="evangelho-referencia">João 3, 16</p><div class="evangelho-texto">curto</div></body></html>'
      ),
    /Scraped content invalid: text too short/
  );
});

test('formatGospelMessage omits the default title and escapes Markdown', () => {
  const message = formatGospelMessage({
    date: 'Sexta-feira, 18 de dezembro de 2026',
    title: 'Evangelho do Dia',
    reference: 'São João 3, 16',
    text: 'Deus *amou* o mundo_e [todos].',
  });

  assert.ok(!message.includes('📌'));
  assert.ok(message.includes('Deus \\*amou\\* o mundo\\_e \\[todos\\].'));
  assert.ok(message.length <= 4096);
});

test('formatGospelMessage drops reflection then truncates long text within the limit', () => {
  const gospel = {
    date: 'Sexta-feira, 18 de dezembro de 2026',
    reference: 'São Mateus 5, 1-12',
    text: 'a'.repeat(5000),
    reflection: 'reflexão '.repeat(100),
  };

  const message = formatGospelMessage(gospel);

  assert.ok(message.length <= 4096);
  assert.ok(!message.includes('REFLEXÃO'));
  assert.ok(message.endsWith('────────────────────────\n🙏 _Fonte: Canção Nova_'));
});

test('validateGospelData rejects error, empty and stale payloads', () => {
  const fresh = {
    date: '18/12/2026',
    text: GOSPEL_TEXT,
    scrapedAt: new Date().toISOString(),
  };

  assert.doesNotThrow(() => validateGospelData(fresh));
  assert.throws(() => validateGospelData({ ...fresh, error: 'network down' }), /contains an error/);
  assert.throws(() => validateGospelData({ ...fresh, text: '   ' }), /has no text/);
  assert.throws(
    () => validateGospelData({ ...fresh, scrapedAt: new Date(Date.now() - 25 * 60 * 60 * 1000).toISOString() }),
    /is stale/
  );
  assert.throws(() => validateGospelData({ ...fresh, scrapedAt: undefined }), /missing scrapedAt/);
});
