import { config, inSeason, previewMode, visits } from './config.js';

function stylesheet(name, signal) {
    return new Promise((resolve, reject) => {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = new URL(`${name}.css`, import.meta.url);
        link.onload = resolve;
        link.onerror = reject;
        signal.addEventListener('abort', () => link.remove());
        document.head.append(link);
    });
}

export function start(entry) {
    if (!entry?.isConnected || document.documentElement.hasAttribute('data-turbo-preview')) return;
    const mode = previewMode(entry.dataset.dev === '1', location);
    const store = visits(Boolean(mode));
    if (mode === 'reset') return store.reset();
    if (mode === 'off' || (!mode && !inSeason(Date.now()))) return;

    const controller = new AbortController();
    const { signal } = controller;
    const stop = () => controller.abort();
    const active = () => !signal.aborted && entry.isConnected && (mode || inSeason(Date.now()));
    document.addEventListener('turbo:before-cache', stop, { signal });
    document.addEventListener('turbo:before-render', stop, { signal });
    window.addEventListener('pageshow', event => {
        if (event.persisted) {
            stop();
            start(entry);
        }
    }, { signal });
    function visibility() {
        if (!active()) return stop();
        document.documentElement.classList.toggle('cdos-festive-paused', document.hidden);
    }
    document.addEventListener('visibilitychange', visibility, { signal });
    signal.addEventListener('abort', () => document.documentElement.classList.remove('cdos-festive-paused'));
    visibility();
    // A full campaign exceeds the browser's signed 32-bit timeout limit.
    if (!mode) {
        let timer;
        function expire() {
            if (!active()) return stop();
            timer = setTimeout(expire, Math.min(2147483647, Date.parse(config.endDate) - Date.now()));
        }
        expire();
        signal.addEventListener('abort', () => clearTimeout(timer));
    }
    if (config.enableDecorations) {
        Promise.all([import('./decorations.js'), stylesheet('decorations', signal)])
            .then(([module]) => {
                if (active()) signal.addEventListener('abort', module.decorate());
            }).catch(() => {});
    }
    if (mode === 'decorations' || (!mode && !store.eligible())) return;
    Promise.all([import('./welcome.js'), stylesheet('welcome', signal)])
        .then(([module]) => {
            if (!active()) return;
            const begin = () => {
                if (!active() || document.hidden || (!mode && !store.eligible())) return;
                module.welcome(entry.dataset.logo, signal, () => store.record() || Boolean(mode));
            };
            if (document.hidden) document.addEventListener('visibilitychange', begin, { once: true, signal });
            else begin();
        }).catch(() => {});
}
