// On Vercel, skip puppeteer's own Chrome download; the prerender script uses
// @sparticuz/chromium there instead (see scripts/prerender.mjs).
module.exports = { skipDownload: !!process.env.VERCEL };
