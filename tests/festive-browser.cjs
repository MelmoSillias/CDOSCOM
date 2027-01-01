// From the project root: NODE_PATH=./var/festive-tools/node_modules node tests/festive-browser.cjs
const { chromium } = require('playwright-core');
const { spawn } = require('node:child_process');
const assert = require('node:assert/strict');
const url = 'http://127.0.0.1:8765';
const server = spawn('php', ['-S', '127.0.0.1:8765', '-t', 'public', 'tests/festive-router.php'], { stdio: 'ignore', env: { ...process.env, APP_ENV: 'dev', APP_DEBUG: '0' } });
const welcome = '.cdos-festive-welcome';
const art = '.cdos-festive-logo';
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

async function run(browser) {
    const page = await browser.newPage({ viewport: { width: 1366, height: 820 }, ignoreHTTPSErrors: true });
    page.on('pageerror', error => console.error(error.message));
    page.on('console', msg => { if (msg.type() === 'error') console.log(msg.text().slice(0, 160)); });
    page.on('response', r => { if (r.status() >= 400) console.log(r.status(), r.url().slice(0, 100)); });
    page.setDefaultTimeout(12500);
    async function visit(path) {
        const response = await page.goto(url + path, { waitUntil: 'commit' });
        assert.equal(response.status(), 200);
        await page.waitForSelector('#cdos-festive-entry', {state: 'attached'});
    }
    async function shot(name) {
        console.log(name, await page.locator('.cdos-festive-year').evaluateAll(nodes => nodes.map(n => [n.style.visibility, n.style.opacity, n.offsetHeight])));
        await page.screenshot({ path: `var/${name}.jpg`, quality: 88, timeout: 7000,
            style: '.sf-toolbar { display:none !important; }' });
    }
    page.on('requestfailed', req => console.log('request failed', req.url().slice(0, 90)));
    await visit('/?festive=preview');
    await page.waitForSelector(welcome);
    await page.waitForFunction(() => Number(document.querySelector('.cdos-festive-year')?.style.opacity) > .24);
    await shot('formation');
    await page.waitForFunction(() => document.querySelector('.cdos-festive-smile path')?.style.strokeDashoffset < .85);
    await shot('smile');
    await page.waitForFunction(() => document.querySelector('.cdos-festive-signature')?.style.opacity === '1');
    await shot('desktop');
    await page.waitForSelector(welcome, { state: 'detached' });
    await shot('decorations');
    await page.setViewportSize({width: 390, height: 844});
    await visit('/?festive=replay');
    await page.waitForFunction(() => document.querySelector('.cdos-festive-signature')?.style.opacity === '1');
    await shot('mobile');
    await page.keyboard.press('Escape');
    await page.waitForSelector(welcome, { state: 'detached' });
    await page.waitForSelector(art);
    await page.click('#mobile-menu-button');
    await page.waitForSelector('#mobile-menu');
    console.log('Menu mobile OK', await page.evaluate(() => !!window.Turbo));
    await page.click('#mobile-menu-button');
    const slides = page.locator('#hero-carousel [data-carousel-item]');
    const before = await slides.evaluateAll(items => items.map(item => item.className));
    await page.locator('#hero-carousel [data-carousel-next]').click();
    await wait(550);
    assert.notDeepEqual(await slides.evaluateAll(items => items.map(item => item.className)), before);
    await page.setViewportSize({width: 844, height: 390});
    await visit('/?festive=preview');
    await page.waitForSelector(welcome);
    await page.setViewportSize({width: 768, height: 1024});
    await page.waitForFunction(() => document.querySelector('.cdos-festive-signature')?.style.opacity === '1');
    await shot('tablet');
    await page.setViewportSize({width: 844, height: 390});
    await wait(250);
    await shot('landscape');
    await page.click('.cdos-festive-skip');
    await page.waitForSelector(welcome, {state: 'detached'});
    await page.waitForSelector(art);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await visit('/?festive=preview');
    await page.waitForSelector('.cdos-festive-signature');
    assert.equal(await page.locator('.cdos-festive-year').isVisible(), true);
    await page.click('.cdos-festive-skip');
    await visit('/?festive=reset');
    await page.waitForFunction(() => !sessionStorage.getItem('cdos_new_year_2027_preview_session_shown'));
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.addInitScript(() => {
        Date.now = () => Date.parse('2027-03-31T12:00:00Z');
        Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined });
    });
    await visit('/');
    await page.waitForSelector(welcome);
    await page.keyboard.press('Escape');
    await page.reload({waitUntil: 'domcontentloaded'});
    await page.waitForSelector(art);
    assert.equal(await page.locator(welcome).count(), 0);
    await page.click('#mobile-menu-button');
    await page.locator('#mobile-menu a[href*="rendez-vous"]').first().click();
    await page.waitForURL('**/rendez-vous');
    await page.waitForSelector(art);
    assert.equal(await page.locator(welcome).count(), 0);
    await page.fill('#firstname', 'Test');
    assert.equal(await page.inputValue('#firstname'), 'Test');
    await visit('/contact?festive=decorations');
    await page.waitForSelector(art);
    await page.fill('#contact-name', 'Test');
    assert.equal(await page.inputValue('#contact-name'), 'Test');
    await visit('/?festive=off');
    await wait(450);
    assert.equal(await page.locator(art).count(), 0);
    console.log('Orientation, clic, réduction, reset, rechargement, navigation, formulaires, off OK');
}

async function sessions() {
    const fs = require('node:fs');
    const profile = fs.mkdtempSync('var/cdos-profile-');
    try {
        for (let i = 0; i <= 8; i++) {
            const context = await chromium.launchPersistentContext(profile, { channel: 'chrome', headless: true });
            try {
                const page = context.pages()[0];
                const date = i === 0 ? '2026-12-31' : i === 8 ? '2027-04-01' : '2027-01-01';
                const assets = [];
                page.on('request', r => { if (r.url().includes('/festive/')) assets.push(r.url()); });
                await page.addInitScript(({ date, i }) => {
                    Date.now = () => Date.parse(date + 'T00:00:00Z');
                    if (i === 7) Object.defineProperty(window, 'sessionStorage', { get() { throw Error('blocked'); } });
                    Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined });
                }, { date, i });
                await page.goto(url + '/a-propos', { waitUntil: 'domcontentloaded' });
                if (i > 0 && i < 8) await page.waitForSelector(art);
                await wait(400);
                if (i === 0 || i === 8) assert.equal(await page.locator(art).count(), 0);
                assert.equal(await page.locator(welcome).count(), i > 0 && i <= 6 ? 1 : 0);
                if (i > 0 && i <= 6) {
                    if (i === 1) {
                        await page.waitForFunction(() => document.querySelector('.cdos-festive-year')?.style.opacity === '1');
                        assert.equal(await page.locator('.cdos-festive-year').isVisible(), true);
                    }
                    await page.click('.cdos-festive-skip');
                    await page.waitForSelector(welcome, { state: 'detached' });
                    assert.equal(await page.evaluate(() => sessionStorage.getItem('cdos_new_year_2027_session_shown')), '1');
                    await page.reload({ waitUntil: 'domcontentloaded' });
                    await page.waitForSelector(art);
                    assert.equal(await page.locator(welcome).count(), 0);
                }
                assert.ok(!assets.some(path => path.includes('/three/')));
                console.log('OK', date, i);
            } finally { await context.close(); }
        }
    } finally { fs.rmSync(profile, { force: true, recursive: true }); }
}

(async () => {
    let browser;
    try {
        browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] });
        if (server.exitCode !== null) throw Error('PHP server unavailable');
        if (process.argv.includes('--sessions')) await sessions();
        else await run(browser);
    } finally {
        await browser?.close();
        server.kill();
    }
})();
