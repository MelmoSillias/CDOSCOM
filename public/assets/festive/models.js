export function models(THREE, low) {
  const T = THREE, pi = Math.PI, tau = 2 * pi, n = low ? 12 : 24;
  const group = () => new T.Group();
  const finish = (color, roughness, metalness = 0) =>
    new T.MeshStandardMaterial({ color, roughness, metalness });
  const ivory = finish(0xfffaf0, .22, .05), azure = finish(0x1675d8, .24, .28);
  const gilt = finish(0xffca63, .23, .88), steel = finish(0xd5ecff, .14, .84);
  const enamel = new T.MeshPhysicalMaterial({ color: 0xfffcf6, roughness: .26,
    clearcoat: .42, clearcoatRoughness: .16, iridescence: .09 });
  const sphere = new T.SphereGeometry(.5, n, n * .75);
  function mesh(parent, geometry, material, x = 0, y = 0, z = 0) {
    const obj = new T.Mesh(geometry, material);
    obj.position.set(x, y, z);
    parent.add(obj);
    return obj;
  }
  function oval(parent, mat, x, y, z, w, h = w, d = w) {
    const obj = mesh(parent, sphere, mat, x, y, z);
    obj.scale.set(w, h, d);
    return obj;
  }
  function wire(parent, mat, radius, points) {
    const curve = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)));
    return mesh(parent, new T.TubeGeometry(curve, n * 2, radius, low ? 6 : 10), mat);
  }
  function solid(parent, shape, mat, depth, bevel, z = 0) {
    return mesh(parent, new T.ExtrudeGeometry(shape, { depth, bevelSize: bevel,
      bevelThickness: bevel, bevelSegments: low ? 2 : 4, curveSegments: n / 2 }), mat, 0, 0, z - depth / 2);
  }
  function normalize(obj, vertical = false) {
    const box = new T.Box3().setFromObject(obj, true);
    const size = box.getSize(new T.Vector3());
    const s = 1 / (vertical ? size.y : Math.max(size.x, size.y, size.z));
    obj.scale.setScalar(s);
    obj.position.copy(box.getCenter(new T.Vector3())).multiplyScalar(-s);
    const root = group();
    root.add(obj);
    return root;
  }

  function numeral(seven) {
    const obj = group(), p = new T.Shape();
    if (seven) {
      p.moveTo(-.30, .47).lineTo(.30, .47).quadraticCurveTo(.32, .47, .32, .44)
        .lineTo(.32, .34).bezierCurveTo(.14, .08, .055, -.16, .025, -.445)
        .quadraticCurveTo(.022, -.47, 0, -.47).lineTo(-.15, -.47)
        .quadraticCurveTo(-.18, -.47, -.175, -.435)
        .bezierCurveTo(-.14, -.13, -.015, .12, .115, .315)
        .lineTo(-.30, .315).quadraticCurveTo(-.32, .315, -.32, .34)
        .lineTo(-.32, .445).quadraticCurveTo(-.32, .47, -.30, .47);
    } else {
      p.moveTo(-.31, .245).bezierCurveTo(-.275, .39, -.15, .47, .012, .47)
        .bezierCurveTo(.20, .47, .313, .362, .313, .20)
        .bezierCurveTo(.313, -.045, .045, -.117, -.095, -.308)
        .lineTo(.295, -.308).quadraticCurveTo(.32, -.308, .32, -.335)
        .lineTo(.32, -.445).quadraticCurveTo(.32, -.47, .295, -.47)
        .lineTo(-.29, -.47).quadraticCurveTo(-.32, -.47, -.32, -.44)
        .lineTo(-.32, -.36).bezierCurveTo(-.32, -.135, .125, .035, .125, .197)
        .bezierCurveTo(.125, .337, -.08, .355, -.142, .205)
        .quadraticCurveTo(-.15, .185, -.175, .192).lineTo(-.29, .217)
        .quadraticCurveTo(-.317, .221, -.31, .245);
    }
    solid(obj, p, enamel, .18, .026);
    solid(obj, p, gilt, .012, .037, -.062);
    return normalize(obj, true);
  }

  // Periodic rings run from the underside to the chewing surface.
  function shell(parent, rows, sample, mat = enamel, cols = n * 2) {
    const positions = [], indices = [];
    for (let j = 0; j <= rows; j++) {
      for (let i = 0; i < cols; i++) {
        positions.push(...sample(j / rows, tau * i / cols));
        if (!j) continue;
        const a = (j - 1) * cols + i, b = (j - 1) * cols + (i + 1) % cols;
        indices.push(a, a + cols, b, b, a + cols, b + cols);
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return mesh(parent, geo, mat);
  }
  function molar() {
    const obj = group();
    // Rounded rectangular equator, cervical constriction and four unequal cusps.
    const profile = new T.SplineCurve([[0, -.018], [.53, -.006], [.78, .04],
      [.91, .13], [1, .29], [.98, .398], [.86, .452], [.65, .455],
      [.39, .427], [0, .414]].map(p => new T.Vector2(...p)));
    const rings = profile.getPoints(low ? 26 : 48);
    shell(obj, rings.length - 1, (t, a) => {
      const { x: r, y } = rings[Math.round(t * (rings.length - 1))];
      const c = Math.cos(a), s = Math.sin(a), k = r / (c ** 4 + s ** 4) ** .25;
      const x = c * k, z = s * k;
      const u = x + .075 * Math.sin(5 * z), v = z - .09 * x;
      const fissure = Math.exp(-85 * u * u) + Math.exp(-70 * v * v);
      const cusp = Math.exp(-7 * ((Math.abs(u) - .49) ** 2 + (Math.abs(v) - .47) ** 2));
      const top = Math.max(0, Math.min(1, (t - .42) * 4));
      const lobe = 1 - .047 * fissure * r + .025 * z;
      return [.342 * x * lobe, y + top * (cusp * (.094 + .023 * x + .016 * z) - .024 * fissure), .30 * z * lobe];
    }, enamel, low ? 40 : 80);
    for (const side of [-1, 1]) {
      shell(obj, n, (t, a) => {
        const r = Math.sqrt(t) * (1 - .16 * t + .12 * Math.sin(pi * t));
        const bend = .145 + .085 * (1 - t) + .027 * Math.sin(t * pi);
        return [side * bend + .165 * r * Math.cos(a), .11 - (.55 + side * .04) * (1 - t),
          .225 * r * Math.sin(a) + side * .035 * (1 - t)];
      }, enamel, n);
    }
    return normalize(obj, true);
  }
  const two = numeral(false), tooth = molar();
  const digits = [two, tooth.clone(), two.clone(), numeral(true)];

  const mirror = group(), brush = group(), floss = group(), crown = group(), ribbon = group();
  mesh(mirror, new T.CylinderGeometry(.024, .038, .73, n), steel, 0, -.34);
  mesh(mirror, new T.CylinderGeometry(.041, .046, .46, n), azure, 0, -.48);
  for (const y of [-.69, -.28, -.24]) mesh(mirror, new T.CylinderGeometry(.047, .047, .014, n), gilt, 0, y);
  mesh(mirror, new T.CylinderGeometry(.163, .163, .035, n * 2), steel, 0, .15).rotation.x = pi / 2;
  mesh(mirror, new T.TorusGeometry(.163, .016, 8, n * 2), gilt, 0, .15);

  oval(brush, azure, 0, -.22, 0, .116, .66, .087);
  oval(brush, ivory, 0, -.24, .028, .072, .42, .046);
  wire(brush, azure, .031, [[0, 0, 0], [0, .17, -.03], [0, .33, 0]]);
  oval(brush, azure, 0, .37, 0, .134, .30, .065);
  const tuft = new T.CylinderGeometry(.016, .013, .098, 6);
  for (let i = -1; i <= 1; i++) for (let j = -3; j <= 3; j++) {
    mesh(brush, tuft, Math.abs(j) === 3 ? azure : ivory, i * .032, .37 + j * .034, .065).rotation.x = pi / 2;
  }

  const caseShape = new T.Shape();
  caseShape.moveTo(-.29, .25).lineTo(.29, .25).lineTo(.29, -.1)
    .quadraticCurveTo(.29, -.32, 0, -.32).quadraticCurveTo(-.29, -.32, -.29, -.1).closePath();
  solid(floss, caseShape, ivory, .22, .06);
  oval(floss, azure, 0, .29, 0, .74, .21, .37);
  mesh(floss, new T.TorusGeometry(.119, .023, 8, n * 2), azure, 0, -.03, .17);
  wire(floss, ivory, .012, [[-.16, .37, 0], [-.25, .56, 0], [.03, .68, 0], [.22, .51, .04], [.16, .37, .06]]);

  const band = [[.37, .02], [.41, 0], [.44, .035], [.46, .23], [.5, 1], [.46, 1], [.4, .23], [.37, .02]];
  shell(crown, band.length - 1, (t, a) => {
    const [r, h] = band[Math.round(t * (band.length - 1))];
    return [r * Math.cos(a), h === 1 ? .32 + .29 * ((1 + Math.cos(6 * a)) / 2) ** 2 : h, r * Math.sin(a)];
  }, gilt, n * 3);
  for (let i = 0; i < 6; i++) oval(crown, enamel, .48 * Math.cos(i * pi / 3), .61, .48 * Math.sin(i * pi / 3), .095);

  const strip = new T.PlaneGeometry(1, 1, 1, n * 3), pos = strip.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const t = pos.getY(i), a = t * 4.5 * pi, r = .19 + .12 * pos.getX(i);
    pos.setXYZ(i, r * Math.cos(a), t, r * Math.sin(a));
  }
  strip.computeVertexNormals();
  const foil = gilt.clone();
  foil.side = T.DoubleSide;
  mesh(ribbon, strip, foil);
  const glass = new T.MeshPhysicalMaterial({ color: 0xbceaff, transparent: true, opacity: .32,
    depthWrite: false, roughness: .08, iridescence: 1, clearcoat: 1 });
  const ball = mat => new T.Mesh(sphere, mat);
  return { digits, tooth, mirror: normalize(mirror), brush: normalize(brush), floss: normalize(floss),
    crown: normalize(crown), ribbon: normalize(ribbon), pearl: ball(enamel), bubble: ball(glass),
    confetti: new T.Mesh(new T.BoxGeometry(.42, 1, .035), gilt), blue: ball(azure), gold: ball(gilt) };
}
