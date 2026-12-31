import { config } from './config.js';

const progress = (time, from, to) => Math.min(1, Math.max(0, (time - from) / (to - from)));

export function welcome(logo, signal, record) {
    const root = document.createElement('div');
    root.className = 'cdos-festive-welcome';
    root.innerHTML = `
        <div class="cdos-festive-stage" aria-hidden="true" style="opacity:0">
            <div class="cdos-festive-veil"></div>
            <canvas></canvas>
            <div class="cdos-festive-copy">
                <div class="cdos-festive-medallion"><img alt="" width="720" height="720"></div>
                <div class="cdos-festive-heading">BONNE ANNÉE</div>
                <div class="cdos-festive-year">${config.year}</div>
                <svg class="cdos-festive-smile" viewBox="0 0 320 46">
                    <defs><linearGradient id="cdos-festive-metal"><stop stop-color="#ffbf39"/><stop offset=".48" stop-color="#fff7ca"/><stop offset="1" stop-color="#ffc348"/></linearGradient></defs>
                    <path d="M7 6 Q160 72 313 6" fill="none" stroke="url(#cdos-festive-metal)" stroke-width="4" stroke-linecap="round" pathLength="1" stroke-dasharray="1"/>
                </svg>
                <div class="cdos-festive-wish">365 nouvelles raisons de sourire.</div>
                <div class="cdos-festive-signature">Cabinet Dentaire Ousmane Sow</div>
            </div>
            <canvas></canvas>
        </div>
        <button type="button" class="cdos-festive-skip" aria-label="Passer les vœux de bonne année 2027">Passer <span aria-hidden="true">››</span></button>`;
    root.querySelector('img').src = logo;
    root.style.setProperty('--center', config.veilCenter);
    root.style.setProperty('--edge', config.veilEdge);
    const [stage, button] = root.children;
    const [veil, canvas, copy, sparks] = stage.children;
    const [badge, heading, year, smile, wish, signature] = copy.children;
    const path = smile.querySelector('path');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const low = innerWidth < 720 || navigator.hardwareConcurrency <= 4 || navigator.deviceMemory <= 2;
    const controls = new AbortController();
    const options = { signal: controls.signal };
    let frame, timer, scene, start, paused, pointer = 0, elapsed = 0;
    let bounds, context;
    const particles = Array.from({ length: low ? config.particles >> 1 : config.particles }, () => ({
        x: Math.random(), y: Math.random(), size: Math.random() ** 3 * 3 + .7,
    }));
    function fallback() {
        scene?.dispose();
        scene = null;
        canvas.hidden = true;
        year.style.visibility = 'visible';
    }
    function release() {
        cancelAnimationFrame(frame);
        controls.abort();
        scene?.dispose();
        scene = null;
    }
    function remove() {
        clearTimeout(timer);
        release();
        root.remove();
        signal.removeEventListener('abort', remove);
    }
    function skip() {
        if (controls.signal.aborted) return;
        cancelAnimationFrame(frame);
        controls.abort();
        root.style.transition = 'opacity 220ms';
        root.style.opacity = '0';
        timer = setTimeout(remove, 230);
    }
    function resize() {
        bounds = smile.getBoundingClientRect();
        sparks.width = root.clientWidth;
        sparks.height = root.clientHeight;
        scene?.resize();
    }
    function sparkle(x, y, radius, alpha) {
        context.globalAlpha = alpha;
        context.beginPath();
        if (radius < 3) context.arc(x, y, radius, 0, Math.PI * 2);
        else {
            for (let i = 0; i < 8; i++) {
                const r = i % 2 ? radius * .25 : radius;
                context.lineTo(x + Math.cos(i * Math.PI / 4) * r, y + Math.sin(i * Math.PI / 4) * r);
            }
        }
        context.fill();
    }
    function glitter(t, trace, exit) {
        if (!context) return;
        const { width, height } = sparks;
        context.clearRect(0, 0, width, height);
        context.fillStyle = '#ffe38b';
        particles.forEach(({ x, y, size }, i) => {
            const px = x * width, py = (y * height + Math.sin(t + i) * 15);
            if (Math.abs(px - width / 2) > bounds.width * .55 || Math.abs(py - height / 2) > bounds.width * .53) {
                sparkle(px, py, size, .55 + .42 * Math.sin(t * 1.4 + i));
            }
            if (exit || (trace > 0 && trace < 1 && x < trace * 5)) {
                const u = exit ? x : trace - x * .2;
                sparkle(bounds.left + bounds.width * (.022 + .956 * u),
                    bounds.top + bounds.height * (.13 + 2.87 * u * (1 - u)) + (y - .5) * (exit ? exit * 120 : x * 40),
                    size * .8, exit ? 1 : 1 - x);
            }
        });
        if (trace > 0 && trace < 1) {
            context.shadowBlur = 14;
            context.shadowColor = '#ffbd34';
            context.fillStyle = 'white';
            sparkle(bounds.left + bounds.width * (.022 + .956 * trace), bounds.top + bounds.height * (.13 + 2.87 * trace * (1 - trace)), 13, 1);
            context.shadowBlur = 0;
        }
    }
    function render(now) {
        start ??= now;
        elapsed = now - start;
        if (elapsed >= config.duration) return remove();
        const t = reduced.matches ? 7 : elapsed * 10 / config.duration;
        const p = (from, to) => progress(t, from, to);
        const exit = p(8.8, 10), trace = p(4.5, 6);
        stage.style.opacity = p(0, 1) * (1 - exit);
        veil.style.setProperty('--blur', `${config.blur * p(0, 1) * (1 - exit)}px`);
        badge.style.opacity = p(1, 1.9);
        badge.style.transform = `scale(${.72 + .28 * p(1, 2.2)})`;
        badge.style.setProperty('--shine', `${(p(1.45, 2.5) - .5) * 210}%`);
        heading.style.opacity = p(1.45, 2.5);
        heading.style.letterSpacing = `${.23 + .19 * (1 - p(1.45, 2.5))}em`;
        year.style.opacity = p(2.5, 4);
        path.style.strokeDashoffset = 1 - trace;
        smile.style.opacity = trace ? 1 - exit : 0;
        wish.style.opacity = p(5.9, 6.45);
        signature.style.opacity = p(6, 6.6);
        glitter(t, trace, exit);
        if (scene) {
            try { scene.draw(t, p, pointer); } catch { fallback(); }
        }
        if (reduced.matches) timer = setTimeout(remove, config.duration - elapsed);
        else frame = requestAnimationFrame(render);
    }
    function visibility() {
        if (document.hidden) {
            paused = performance.now();
            cancelAnimationFrame(frame);
            clearTimeout(timer);
        } else if (paused != null) {
            if (start != null) start += performance.now() - paused;
            paused = null;
            frame = requestAnimationFrame(render);
        }
    }
    signal.addEventListener('abort', remove);
    button.addEventListener('click', skip, options);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') skip(); }, options);
    document.addEventListener('focusin', e => { if (!root.contains(e.target)) skip(); }, options);
    document.addEventListener('keydown', e => {
        if (e.key === 'Tab' && document.activeElement === document.body) {
            e.preventDefault();
            button.focus({ preventScroll: true });
        }
    }, options);
    document.addEventListener('visibilitychange', visibility, options);
    window.addEventListener('resize', resize, options);
    reduced.addEventListener('change', remove, options);
    document.body.append(root);
    if (!root.clientHeight || !record()) return remove();
    frame = requestAnimationFrame(render);
    context = sparks.getContext('2d');
    resize();
    if (reduced.matches || !window.WebGL2RenderingContext) return;
    if (config.enableParallax && !low && matchMedia('(pointer: fine)').matches) {
        window.addEventListener('pointermove', e => { pointer = e.clientX / innerWidth - .5; }, options);
    }
    canvas.addEventListener('webglcontextlost', fallback, options);
    import('./scene.js').then(module => {
        if (controls.signal.aborted || elapsed > config.duration * .25) return;
        scene = module.scene(canvas, year, low);
        year.style.visibility = 'hidden';
    }).catch(fallback);
}
