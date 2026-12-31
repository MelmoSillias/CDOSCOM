// Bamako observes UTC year-round. The upper bound is exclusive.
export const config = {
    enabled: true,
    year: 2027,
    startDate: '2026-01-01T00:00:00Z',
    endDate: '2027-04-01T00:00:00Z',
    duration: 10000,
    maxDisplays: 5,
    enableDecorations: true,
    enableParallax: true,
    veilCenter: .55,
    veilEdge: .32,
    blur: 3,
    particles: 72,
    forcePreview: false,
};

export function inSeason(now) {
    return config.enabled && now >= Date.parse(config.startDate) && now < Date.parse(config.endDate);
}

export function previewMode(dev, { hostname, search }) {
    if (!dev || !['localhost', '127.0.0.1', '[::1]'].includes(hostname)) return '';
    const mode = new URLSearchParams(search).get('festive');
    return ['preview', 'replay', 'decorations', 'reset', 'off'].includes(mode)
        ? mode : config.forcePreview ? 'preview' : '';
}

export function visits(dev) {
    const key = `cdos_new_year_${config.year}${dev ? '_preview' : ''}`;
    const sessionKey = key + '_session_shown';
    function count() {
        const value = JSON.parse(localStorage.getItem(key) || '{}').displayCount ?? 0;
        return Number.isSafeInteger(value) && value >= 0 ? value : config.maxDisplays;
    }
    return {
        eligible() {
            try {
                return !sessionStorage.getItem(sessionKey) && count() < config.maxDisplays;
            } catch { return false; } // Prefer decorations alone to repeated welcomes.
        },
        record() {
            try {
                const displayCount = count() + 1;
                sessionStorage.setItem(sessionKey, '1');
                localStorage.setItem(key, JSON.stringify({
                    displayCount, lastDisplayedAt: new Date().toISOString(),
                    completed: displayCount >= config.maxDisplays, version: String(config.year),
                }));
                return true;
            } catch { return false; }
        },
        reset() {
            try {
                localStorage.removeItem(key);
                sessionStorage.removeItem(sessionKey);
            } catch { /* Storage can be blocked by browser policy. */ }
        },
    };
}
