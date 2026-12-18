/**
 * Script to scrape the Gospel of the Day from Canção Nova website
 * This script uses cheerio to parse HTML and axios to fetch the page
 */

const axios = require('axios');
const cheerio = require('cheerio');
const fs = require('fs');
const path = require('path');

const DEFAULT_CANCAO_NOVA_URL = 'https://liturgia.cancaonova.com/pb/';
const REQUEST_TIMEOUT_MS = 15000;
const MAX_RESPONSE_BYTES = 2 * 1024 * 1024;
const MIN_GOSPEL_TEXT_LENGTH = 200;
const OUTPUT_PATH = path.join(__dirname, '..', 'gospel-data.json');

const compactText = (value) => String(value || '').replace(/\s+/g, ' ').trim();
const normalizeText = (value) =>
  String(value || '')
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

/**
 * Parse and validate the Canção Nova liturgy page.
 */
function extractParagraphs($, selector) {
  const element = $(selector).first();
  const paragraphs = element
    .find('p')
    .map((_, node) => normalizeText($(node).text()))
    .get()
    .filter(Boolean);

  return paragraphs.length > 0 ? paragraphs.join('\n\n') : normalizeText(element.text());
}

function parseGospelHtml(html) {
  const $ = cheerio.load(html || '');

  const title = compactText($('.liturgia-title').first().text()) || 'Evangelho do Dia';
  const reference = compactText($('.evangelho-referencia').first().text());
  const text = extractParagraphs($, '.evangelho-texto');
  const reflection = extractParagraphs($, '.reflexao');

  if (!reference) {
    throw new Error('Scraped content invalid: reference');
  }
  if (!text) {
    throw new Error('Scraped content invalid: text');
  }
  if (text.length < MIN_GOSPEL_TEXT_LENGTH) {
    throw new Error(`Scraped content invalid: text too short (${text.length} chars)`);
  }

  return { title, reference, text, reflection };
}

async function fetchGospelHtml(url) {
  const response = await axios.get(url, {
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
    },
    responseType: 'text',
    timeout: REQUEST_TIMEOUT_MS,
    maxContentLength: MAX_RESPONSE_BYTES,
  });

  if (typeof response.data !== 'string') {
    throw new Error('Unexpected response type from Canção Nova');
  }

  return response.data;
}

function removeOutput() {
  try {
    if (fs.existsSync(OUTPUT_PATH)) {
      fs.unlinkSync(OUTPUT_PATH);
    }
  } catch (error) {
    console.warn('Could not remove stale gospel-data.json:', error.message);
  }
}

/**
 * Scrape the Gospel of the Day from Canção Nova.
 * On any failure the stale output is removed and the error is rethrown.
 */
async function scrapeGospel(url = process.env.CANCAO_NOVA_URL || DEFAULT_CANCAO_NOVA_URL) {
  try {
    console.log('Fetching gospel from Canção Nova...');

    const html = await fetchGospelHtml(url);
    const parsed = parseGospelHtml(html);

    const gospel = {
      date: new Date().toLocaleDateString('pt-BR', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
      ...parsed,
      sourceUrl: url,
      scrapedAt: new Date().toISOString(),
    };

    fs.writeFileSync(OUTPUT_PATH, JSON.stringify(gospel, null, 2));
    console.log('Gospel scraped successfully!');
    console.log(`Saved to: ${OUTPUT_PATH}`);

    return gospel;
  } catch (error) {
    removeOutput();
    console.error('Error scraping gospel:', error.message);
    throw error;
  }
}

// Run the scraper
if (require.main === module) {
  scrapeGospel()
    .then(() => {
      console.log('Scraping completed!');
      process.exit(0);
    })
    .catch(() => {
      process.exit(1);
    });
}

module.exports = { scrapeGospel, parseGospelHtml, OUTPUT_PATH };
