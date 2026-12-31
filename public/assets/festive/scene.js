import * as T from './three/three.module.min.js';
import { models } from './models.js';

// Broad studio panels reflected in the instruments and the enamel.
function studio() {
    const map = document.createElement('canvas');
    map.width = 512;
    map.height = 256;
    const ctx = map.getContext('2d');
    const sky = ctx.createLinearGradient(0, 0, 0, 256);
    ['#ffffff', '#9ab9ea', '#243878', '#badcff'].forEach((color, i) => sky.addColorStop(i / 3, color));
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 512, 256);
    ctx.fillStyle = 'white';
    for (const x of [30, 142, 320, 409]) ctx.fillRect(x, 40, 43, 111);
    const texture = new T.CanvasTexture(map);
    texture.mapping = T.EquirectangularReflectionMapping;
    texture.colorSpace = T.SRGBColorSpace;
    return texture;
}

// x/y are viewport fractions; sizes are relative to the smaller viewport dimension.
const props = [
    ['tooth', .118, .23, .137, .48], ['mirror', .88, .73, .24, -.58],
    ['brush', .13, .77, .22, -.53], ['ribbon', .85, .19, .14, -.7],
    ['gold', .24, .13, .045, 0], ['pearl', .94, .32, .06, 0],
    ['blue', .063, .69, .058, 0], ['bubble', .72, .86, .075, 0],
    ['ribbon', .025, .52, .19, .55], ['crown', .77, .12, .085, .4],
    ['floss', .21, .89, .11, -.4], ['tooth', .983, .48, .15, -.4],
    ['bubble', .205, .32, .068, 0], ['pearl', .025, .9, .115, 0],
    ['gold', .785, .78, .054, 0], ['blue', .94, .9, .081, 0],
];

export function scene(canvas, year, low) {
    const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
    const world = new T.Scene();
    const camera = new T.OrthographicCamera(-1, 1, 1, -1, 1, 5000);
    camera.position.z = 2500;
    world.environment = studio();
    world.environmentIntensity = .85;
    const key = new T.DirectionalLight(0xfff7ea, 1.65);
    const rim = new T.DirectionalLight(0x90cdff, 2.3);
    rim.position.set(2, 1, -2);
    const glint = new T.PointLight(0xffefcb, 0);
        world.add(key, rim, glint, new T.HemisphereLight(0xffffff, 0x5e80cc, .62));
    const kit = models(T, low);
    world.add(...kit.digits);
    const pieces = props.slice(0, low ? 9 : props.length);
    for (let i = 0; i < (low ? 6 : 19); i++) {
        pieces.push(['confetti', i % 2 ? .92 - Math.random() * .17 : .04 + Math.random() * .18,
            Math.random(), .013 + Math.random() * .019, i]);
    }
    const objects = pieces.map(([name]) => kit[name].clone());
    world.add(...objects);
    let width, height, unit, center;
    function resize() {
        width = canvas.clientWidth;
        height = canvas.clientHeight;
        const box = year.getBoundingClientRect();
        center = height / 2 - box.top - box.height / 2;
        unit = box.height;
        renderer.setPixelRatio(Math.min(devicePixelRatio, low ? 1.25 : 1.65));
        renderer.setSize(width, height, false);
        Object.assign(camera, { left: -width / 2, right: width / 2, top: height / 2, bottom: -height / 2 });
        camera.updateProjectionMatrix();
    }
    resize();
    function draw(t, progress, pointer) {
        const leave = progress(8.8, 10);
        key.position.set(-1 + 2 * Math.sin(t * .42) + 5 * progress(4.5, 6) - 3 * progress(6, 8), 2, 3);
        const sweep = progress(4.5, 6);
        glint.position.set((sweep - .5) * 3.6 * unit, center + .16 * unit, .66 * unit);
        glint.intensity = Math.sin(sweep * Math.PI) * unit * unit * .56;
        kit.digits.forEach((digit, i) => {
            const enter = 1 - (1 - progress(2.5 + i * .29, 3.6 + i * .3)) ** 3;
            const offset = (i - 1.5) * .81;
            digit.visible = enter > 0;
            digit.scale.setScalar(unit * enter * (1 - .35 * leave));
            digit.position.set(unit * offset * (1 + .29 * (1 - enter + leave)),
                center + unit * (i % 2 ? 1 : -1) * (1 - enter) * .62, 0);
            digit.rotation.set((i === 1 ? .29 : .07) + (1 - enter) * .7,
                (i - 1.5) * -.115 + (1 - enter) * (i % 2 ? -1.3 : 1), i === 1 ? -.09 : 0);
        });
        objects.forEach((item, i) => {
            const [name, x, y, size, angle] = pieces[i];
            const confetti = name === 'confetti';
            const enter = progress(confetti ? 4.6 : .1 + i % 5 * .24, confetti ? 5.8 : 2.2 + i % 4 * .64);
            const phase = i * 4 + t * (.38 + i % 4 * .12);
            const side = Math.sign(x - .5);
            const span = Math.min(width, height) * size;
            const py = (height / 2 - height * y) + Math.sin(phase) * 8;
            const px = Math.abs(width * (x - .5)) + pointer * side * (i % 3 + 1) * 3;
            const proximity = Math.min(1, Math.max(0, (1.95 - (Math.abs(py - center) - span * .35) / unit) / .4));
                        const clearance = (unit * 1.59 + span * .46) * proximity;
            item.position.set(side * (Math.max(clearance, px) + width * (.26 * (1 - enter) ** 2 + leave * .14)),
                py * (1 + .24 * leave), (i % 5 - 2) * 60);
            item.scale.setScalar(span * enter * (1 - leave * .62));
            item.rotation.set(.19 + .32 * Math.cos(phase), .45 * Math.sin(phase), angle + .18 * Math.sin(phase) + (confetti ? t : 0));
        });
        renderer.render(world, camera);
    }
    function dispose() {
        const resources = new Set();
        world.traverse(node => {
            if (node.isMesh) { resources.add(node.geometry); resources.add(node.material); }
        });
        resources.forEach(resource => resource.dispose());
        world.environment.dispose();
        renderer.dispose();
        renderer.forceContextLoss();
    }
    return { resize, draw, dispose };
}
