const artwork = `
<defs>
    <linearGradient id="cdos-festive-gold" x2="100%" y2="28%">
        <stop stop-color="#ac6715"/>
        <stop offset=".22" stop-color="#efb94c"/>
        <stop offset=".38" stop-color="#fff1af"/>
        <stop offset=".6" stop-color="#da9225"/>
        <stop offset=".86" stop-color="#ffdf80"/>
        <stop offset="1" stop-color="#bc7516"/>
    </linearGradient>
    <linearGradient id="cdos-festive-fold" x2="0" y2="100%">
        <stop stop-color="#915019"/>
        <stop offset=".55" stop-color="#e5a537"/>
        <stop offset="1" stop-color="#9d5515"/>
    </linearGradient>
    <radialGradient id="cdos-festive-nacre" cx="34%" cy="27%" r="76%">
        <stop stop-color="white"/>
        <stop offset=".35" stop-color="#fff9e9"/>
        <stop offset=".8" stop-color="#dac6a0"/>
        <stop offset="1" stop-color="#fff2c8"/>
    </radialGradient>
    <linearGradient id="cdos-festive-glass" x2="65%" y2="100%">
        <stop stop-color="white" stop-opacity=".95"/>
        <stop offset=".55" stop-color="#9edaff" stop-opacity=".2"/>
        <stop offset="1" stop-color="#70b4ed" stop-opacity=".48"/>
    </linearGradient>

    <radialGradient id="cdos-festive-sapphire" cx="30%" cy="22%" r="80%">
        <stop stop-color="#e9fcff"/><stop offset=".24" stop-color="#70bfff"/>
        <stop offset=".68" stop-color="#2452c7"/><stop offset="1" stop-color="#112c78"/>
    </radialGradient>
    <circle id="cdos-festive-blue" r="7" fill="url(#cdos-festive-sapphire)"/>
    <g id="cdos-festive-burst" fill="none" stroke="url(#cdos-festive-gold)" stroke-linecap="round" stroke-width="1.8">
        <path d="M0 -9V-25M7 -6L17 -17M9 1L23 3M6 7L14 19M-1 10L-4 22M-7 6L-19 16M-10 0L-25 -2M-6 -7L-14 -19"/>
        <circle r="17" stroke="#5796dc" stroke-width="3" stroke-dasharray=".2 13.15" transform="rotate(25)"/>
        <use href="#cdos-festive-star" transform="scale(.48)" stroke="none"/>
    </g>
    <g id="cdos-festive-ribbon">
        <path fill="url(#cdos-festive-fold)" d="M49 12C60 24 32 44 43 54L34 49C23 38 52 20 40 9Z M98 33C104 43 86 58 94 65L87 62C77 54 97 40 91 29Z"/>
        <path fill="url(#cdos-festive-gold)" d="M2 43C12 16 39 -2 49 12Q52 16 49 22C42 9 16 29 11 44L8 38Z M34 49C45 61 85 13 98 33Q100 36 98 42C88 25 53 70 38 54Z M87 62C96 71 116 51 124 44L122 50L127 49C111 65 95 75 87 62Z"/>
        <path fill="none" stroke="#fff4bd" stroke-linecap="round" d="M7 34Q27 6 43 10M45 53C60 51 83 27 94 32M95 66Q105 66 120 49"/>
    </g>
    <path id="cdos-festive-star" fill="url(#cdos-festive-gold)" d="M0 -13C1 -4 3 -2 10 0C3 1 1 4 0 13C-1 4 -3 1 -10 0C-3 -2 -1 -4 0 -13Z"/>
    <circle id="cdos-festive-pearl" r="5" fill="url(#cdos-festive-nacre)" stroke="#d6ac5a" stroke-width=".5"/>
    <g id="cdos-festive-bubble">
        <circle r="12" fill="url(#cdos-festive-glass)" stroke="#78b8ef" stroke-opacity=".7"/>
        <path d="M-9 -2Q-8 -8 -2 -9M5 8L7 6" stroke="white" fill="none" stroke-width="2" stroke-linecap="round"/>
    </g>
    <g id="cdos-festive-tooth" transform="rotate(-14)">
        <path d="M0 -17C-14 -24 -23 -14 -17 0C-13 8 -14 21 -8 21C-4 21 -5 6 0 6S4 21 9 21C14 21 14 8 17 0C23 -16 13 -23 0 -17Z" fill="url(#cdos-festive-glass)" stroke="#76afe1" stroke-width="1.4"/>
        <path d="M-14 -6Q-14 -15 -6 -14M-2 -16Q3 -13 7 -14" stroke="white" stroke-width="2.4" stroke-linecap="round" fill="none"/>
    </g>
    <g id="cdos-festive-smile">
        <path d="M-29 -7Q-4 20 29 -10C15 13 -16 17 -29 -7Z" fill="url(#cdos-festive-gold)"/>
        <path d="M-32 -4Q-31 -9 -25 -10M25 -12Q31 -12 32 -7" fill="none" stroke="#dc9b31" stroke-width="2" stroke-linecap="round"/>
    </g>
    <g id="cdos-festive-confetti" fill="url(#cdos-festive-gold)">
        <path d="M0 0L7 -4L9 0L2 3Z M48 6L52 5L55 14L51 14Z"/>
        <path d="M19 20L22 22L18 28L15 26Z" fill="#78bce8"/>
        <circle cx="31" cy="-6" r="2"/>
    </g>
</defs>`;

function motif(name, x, y, scale = 1) {
    const motion = name === 'star' ? 'glint' : name === 'ribbon' ? 'sway' : 'float';
    return `<g transform="translate(${x} ${y}) scale(${scale})">
        <use class="cdos-festive-${motion}" href="#cdos-festive-${name}"/>
    </g>`;
}

const curl = motif('ribbon', 5, 4) + motif('pearl', 74, 24, .8) + motif('star', 121, 26, .7);
const enamel = motif('bubble', 28, 49, .8) + motif('tooth', 72, 40)
    + motif('star', 93, 19, .75) + motif('bubble', 112, 52, .48);
const smile = motif('smile', 70, 42) + motif('star', 106, 24, .72) + motif('pearl', 28, 35, .8);
const scatter = motif('confetti', 44, 31) + motif('pearl', 22, 49) + motif('star', 115, 51, .65);

const celebration = `
    <text x="70" y="48" font-size="34" font-weight="700" letter-spacing="1" text-anchor="middle" fill="currentColor">2027</text>
    <use href="#cdos-festive-smile" transform="translate(70 61) scale(1.15 .86)"/>`
    + motif('star', 18, 34, .79) + motif('star', 122, 21, .56) + motif('pearl', 119, 50, .62);
const fireworks = motif('burst', 44, 43, 1.12) + motif('burst', 95, 24, .61)
    + motif('blue', 83, 60, .6) + motif('star', 118, 49, .71) + motif('pearl', 12, 18, .72);
const pendants = `
    <path d="M26 0V23 M69 0V42 M110 0V15" stroke="#d6a03d" fill="none"/>
    <circle cx="26" cy="32" r="10" fill="url(#cdos-festive-gold)"/>
    <circle cx="69" cy="54" r="15" fill="url(#cdos-festive-sapphire)"/>
    <path d="M55 51Q69 62 83 51M65 40V37H73V40" stroke="#ffdf80" stroke-width="2" fill="none"/>
    <circle cx="110" cy="21" r="7" fill="url(#cdos-festive-nacre)"/>`
    + motif('star', 98, 50, .75) + motif('star', 39, 61, .46) + motif('bubble', 124, 39, .38);
const jewels = motif('blue', 25, 46, 1.25) + motif('star', 47, 28, .8)
    + motif('pearl', 76, 52, 1.1) + motif('bubble', 110, 25, .76) + motif('star', 126, 60, .42);

function svg(position, content) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    node.setAttribute('class', `cdos-festive-art cdos-festive-${position}`);
    node.setAttribute('aria-hidden', 'true');
    node.setAttribute('focusable', 'false');
    node.setAttribute('viewBox', '0 0 140 80');
    node.setAttribute('width', '0');
    node.setAttribute('height', '0');
    node.innerHTML = content;
    return node;
}

let removeCurrent;

export function decorate() {
    removeCurrent?.();
    const logo = document.querySelector('#navbar img[src*="logoCDOS"]');
    const hero = document.querySelector('main > #home');
    const footer = document.querySelector('body > #navbar ~ footer');
    const placements = [
        [document.body, 'edge-west', curl + motif('star', 120, 16)],
        [document.body, 'edge-east', enamel + motif('confetti', 32, 42)],
        [logo?.parentElement, 'logo', curl + motif('star', 47, 40, 1.3)],
                [logo?.parentElement, 'logo-pendants', pendants],
        [document.body, 'edge-north', jewels],
        [document.body, 'edge-south', scatter],
        [hero, 'lead', curl],
        [hero, 'yearmark', celebration],
        [hero, 'pendants', pendants],
        [hero, 'burst', fireworks],
        [hero, 'gems', jewels],
        [hero, 'trail', enamel],
        [hero, 'lower', scatter],
        [document.querySelector('main > #about'), 'left', smile],
        [document.querySelector('main > #team'), 'right', scatter],
        [document.querySelector('main > #services, main > #services-details'), 'left', enamel],
        [document.querySelector('main > #news, main > #news-details'), 'right', curl],
        [document.querySelector('main > #gallery'), 'left', scatter],
        [document.querySelector('main > #appointment'), 'right', fireworks],
        [document.querySelector('main > #contact'), 'left', jewels],
        [footer, 'end', curl],
        [footer, 'yearmark', celebration],
        [footer, 'finale', fireworks + motif('tooth', 118, 55, .54)],
    ];

    const accents = [jewels, curl, enamel, fireworks, scatter, smile];
    document.querySelectorAll('main > section').forEach((section, index) => {
        placements.push([section, 'section-bottom', accents[index % accents.length]]);
    });
    document.querySelectorAll('main h2').forEach((heading, index) => {
        placements.push([heading, 'heading', accents[index % accents.length]]);
    });
    document.querySelectorAll(
        '#navbar a.rounded-full, #mobile-menu a.rounded-full, main a.rounded-full, '
        + 'main a.rounded-lg, main button[type="submit"]'
    ).forEach((button, index) => {
        placements.push([button, 'button', index % 2 ? scatter : jewels]);
    });
    document.querySelectorAll('main .shadow-lg.rounded-xl, main .shadow-xl.rounded-xl, main article')
        .forEach((card, index) => {
            if (index < 12) placements.push([card, 'card', accents[index % accents.length]]);
        });

    const nodes = [];
    const hosts = new Set();
    for (const [host, position, content] of placements) {
        if (!host) continue;
        if (!nodes.length) {
            const defs = svg('definitions', artwork);
            document.body.append(defs);
            nodes.push(defs);
        }
        if (host !== document.body && getComputedStyle(host).position === 'static'
                    && !host.classList.contains('cdos-festive-anchor')) {
            host.classList.add('cdos-festive-anchor');
            hosts.add(host);
        }
        const node = svg(position, content);
        host.append(node);
        nodes.push(node);
    }

    function cleanup() {
        if (removeCurrent !== cleanup) return;
        nodes.forEach(node => node.remove());
        hosts.forEach(host => host.classList.remove('cdos-festive-anchor'));
        removeCurrent = undefined;
    }
    removeCurrent = cleanup;
    return cleanup;
}
