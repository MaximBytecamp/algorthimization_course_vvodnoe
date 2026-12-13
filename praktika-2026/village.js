// Each chalet is built in a local frame. Its threshold is the origin, facing +Z.
function buildVillage(scene, glow, count = 0) {
  const T = THREE, pi = Math.PI;
  const snow = 0xe6f3ff, cream = 0xffdfa4, timber = 0x522737, oak = 0x944737;
  const pine = 0x106052, gold = 0xffb84c, red = 0xe32941, slate = 0x262742;
  const sides = [-1, 1], colors = [0xffe98a, 0xff6855, 0x85ffcb, 0xffbc48];
  const triangle = new T.Shape();
  triangle.moveTo(-.5, 0);
  triangle.lineTo(.5, 0);
  triangle.lineTo(0, 1);
  triangle.closePath();
  const geometry = {
    box: new T.BoxGeometry(),
    ball: new T.SphereGeometry(1, 8, 6),
    peak: new T.ExtrudeGeometry(triangle, { depth: 1, bevelEnabled: false }),
    face: new T.CylinderGeometry(1, 1, 1, 40),
    spire: new T.ConeGeometry(1, 1, 8),
    ice: new T.ConeGeometry(1, 1, 5),
  };
  const matte = new T.MeshLambertMaterial();
  const bright = new T.MeshBasicMaterial({ toneMapped: false });
  // Faded ellipses stand in for the reflected light on snow, avoiding point lights.
  const pool = new T.MeshBasicMaterial({
    vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending
  });
  const patch = geometry.patch = new T.PlaneGeometry(2, 2, 12, 12);
  const pos = patch.attributes.position, falloff = [];
  for (let i = 0; i < pos.count; i++) {
    const r2 = pos.getX(i) ** 2 + pos.getY(i) ** 2;
    falloff.push(1, 1, 1, .47 * Math.max(0, 1 - r2) ** 3);
  }
  patch.setAttribute('color', new T.Float32BufferAttribute(falloff, 4));
  const batches = new Map(), frame = new T.Matrix4(), part = new T.Object3D();
  const point = new T.Vector3();
  function add(shape, color, x, y, z, w, h, d, tilt = 0, lit = false, pitch = 0) {
    const key = shape + lit;
    if (!batches.has(key)) batches.set(key, { shape, lit, parts: [] });
    part.position.set(x, y, z);
    part.rotation.set(pitch, 0, tilt);
    part.scale.set(w, h, d);
    part.updateMatrix();
    batches.get(key).parts.push([part.matrix.clone().premultiply(frame), color]);
  }
  const box = (...args) => add('box', ...args);
  const ball = (c, x, y, z, r, h = r, d = r, lit = false) =>
    add('ball', c, x, y, z, r, h, d, 0, lit);
  function halo(x, y, z, size, color, opacity) {
    point.set(x, y, z).applyMatrix4(frame);
    glow(scene, point.x, point.y, point.z, size, color, opacity);
  }
  function disc(x, y, z, r, c, lit = false) {
    add('face', c, x, y, z, r, .08, r, 0, lit, pi / 2);
  }
  function roof(x, base, half, rise, front, depth, wall) {
    const angle = Math.atan2(rise, half), length = Math.hypot(half, rise);
    add('peak', wall, x, base, front - depth, half * 2, rise, depth - .52);
    for (const s of sides) {
      const a = -s * angle, cx = x + s * half / 2, cy = base + rise / 2;
      box(slate, cx, cy, front - depth / 2, length + .24, .38, depth, a);
      box(oak, cx, cy - .04, front, length + .22, .35, .14, a);
      box(cream, cx, cy - .12, front + .08, length + .23, .065, .035, a);
      box(snow, cx, cy + .32, front - depth / 2, length + .49, .37, depth + .31, a);
      for (let j = 0; j < 11; j++) {
        const f = j / 10, px = x + s * half * f, py = base + rise * (1 - f);
        ball(snow, px, py + .31, front + .11, .33, .22 + .05 * Math.cos(5 * j), .26);
        if (j % 2 || count >= j)
          ball(colors[(j + 1) % 4], px, py - .27, front, .071, .09, .071, true);
        if (j > 6) add('ice', 0xbee4ff, px, py - .32, front - .12,
          .075, .19 + (j % 3) * .18, .075, pi);
      }
    }
  }
  function swag(x, y, z, span, sag, n) {
    for (let j = 0; j <= n; j++) {
      const u = j / n - .5, px = x + u * span, py = y - sag * (1 - 4 * u * u);
      ball(j % 2 ? pine : 0x124b41, px, py, z, span * .79 / n, .124, .117);
      if (j % 3 === 0 || count >= (j % 10) + 1)
        ball(colors[j % 4], px, py - .066, z + .099, .061, .07, .061, true);
    }
    for (const s of sides) {
      box(red, x + s * .123, y - sag, z + .14, .24, .165, .11, s * .33);
      box(red, x + s * .09, y - sag - .146, z + .14, .093, .25, .075, s * .34);
    }
    ball(gold, x, y - sag, z + .215, .09);
  }
  function windowAt(x, y, w, h, shutter, tint) {
    box(timber, x, y, .085, w + .28, h + .31, .23);
    box(cream, x, y, .201, w + .112, h + .13, .065);
    box(tint, x, y, .239, w, h, .04, 0, true);
    box(oak, x, y, .28, .064, h, .061);
    for (const s of sides) {
      box(oak, x, y + s * h / 6, .28, w, .054, .061);
      if (shutter) {
        const u = x + s * (w / 2 + .31);
        box(shutter, u, y, .098, .29, h + .12, .13);
        box(cream, u, y, .171, .115, .115, .036, pi / 4);
        for (const k of sides) box(timber, u, y + k * h * .38, .18, .26, .07, .04);
      }
    }
    box(oak, x, y - h / 2 - .14, .23, w + .52, .17, .51);
    ball(snow, x, y - h / 2 - .038, .371, w * .61, .095, .198);
    ball(snow, x, y + h / 2 + .15, .16, w * .583, .122, .16);
  }
  function porch(door) {
    add('patch', 0xff9a32, 0, .027, .67, 2.95, 4.65, 1, 0, false, -pi / 2);
    box(timber, 0, 1.43, .072, 2.08, 2.86, .174);
    for (let j = -3; j <= 3; j++) box(door, j * .235, 1.39, .163, .222, 2.68, .098);
    for (const s of sides) {
      box(cream, s * .93, 1.36, .19, .145, 2.72, .185);
      box(oak, 0, 1.36 + s * 1.184, .242, 1.67, .132, .114);
      box(timber, s * 1.204, 2.37, .321, .06, .12, .57);
      box(0xffcc66, s * 1.204, 2.111, .55, .221, .347, .214, 0, true);
      for (const k of sides) box(slate, s * 1.204, 2.11 + k * .187, .55, .288, .078, .27);
      halo(s * 1.204, 2.111, .728, 1.42, 0xff9533, .64);
    }
    box(cream, 0, 2.81, .18, 2.08, .17, .168);
    box(oak, 0, .076, .31, 2.21, .16, .69);
    ball(gold, .61, 1.14, .297, .1);
    for (let j = 0; j < 18; j++) {
      const a = j * pi / 9, x = .35 * Math.sin(a), y = 1.875 + .35 * Math.cos(a);
      ball(j % 2 ? pine : 0x198764, x, y, .265, .127);
      if (j % 3 === 0) ball(j % 2 ? gold : red, x, y, .382, .062);
    }
    swag(0, 3.28, .505, 3.16, .24, 18);
  }
  function chalet(x, z, yaw, width, eave, rise, wall, accent, tower = false) {
    frame.makeRotationY(yaw).setPosition(x, 0, z);
    const half = width / 2;
    box(wall, 0, eave / 2, -3.48, width, eave, 6.96);
    box(timber, 0, .325, -3.423, width + .045, .65, 7.04);
    for (const y of [.648, 3.38, eave - .11]) {
      box(timber, 0, y, .098, width, .24, .278);
      box(cream, 0, y + .044, .24, width, .062, .034);
    }
    for (const s of sides) {
      for (const p of [half - .18, 1.534]) {
        box(timber, s * p, eave / 2, .08, .22, eave, .22);
        box(oak, s * p, eave / 2, .19, .112, eave, .042);
      }
      const wx = s * (half + 1.49) / 2;
      windowAt(wx, 1.913, 1.34, 1.767, 0, 0xffc15c);
      windowAt(wx, 4.888, 1.087, 1.54, accent, 0xffdc83);
      halo(wx, 1.89, .329, 3.12, 0xff8626, .38);
      add('patch', 0xff8c32, wx, .025, .24, 2.25, 3.72, 1, 0, false, -pi / 2);
      ball(snow, wx, .132, .135, 1.23, .339, .59);
      box(oak, s * 1.057, 3.965, .866, .131, 1.26, .126);
      ball(gold, s * 1.057, 4.64, .866, .108);
      for (let j = 1; j <= 4; j++)
        box(cream, s * j * .207, 3.995, .866, .077, .821, .088);
      box(oak, s * .97, 3.099, .418, .134, .949, .14, 0, false, .82);
      for (const k of sides)
        box(oak, wx + k * .43, eave + .4, .103, .134, 1.43, .171, k * .72);
    }
    windowAt(0, 4.803, 1.32, 1.961, accent, 0xffba57);
    box(timber, 0, 3.53, .48, 2.49, .245, 1.08);
    box(oak, 0, 4.421, .866, 2.277, .15, .177);
    ball(snow, 0, 4.519, .866, 1.143, .075, .129);
    swag(0, 4.377, .99, 2.11, .283, 15);
    porch(accent);
    roof(0, eave, half + .08, rise, .514, 7.62, wall);
    const cx = (x > 0 ? 1 : -1) * half * .638;
    box(0x9b4950, cx, eave + 1.37, -2.825, .829, 3.67, .879);
    box(timber, cx, eave + 3.19, -2.825, 1.085, .258, 1.081);
    ball(snow, cx, eave + 3.35, -2.825, .756, .228, .734);
    if (!tower) {
      const y = eave + rise * .381;
      disc(0, y, .156, .772, timber);
      disc(0, y, .221, .662, cream);
      disc(0, y, .285, .555, 0xffc966, true);
      for (let j = 0; j < 3; j++)
        box(oak, 0, y, .334, .07, 1.17, .068, j * pi / 3);
      halo(0, y, .414, 2.431, 0xffac3a, .4);
    }
  }
  chalet(-8, -9, 0, 7.8, 6.55, 3.21, 0xb84048, 0x16706b);
  chalet(8, -9, 0, 7.8, 6.24, 3.86, 0x227e86, 0xb72d48);
  chalet(-12, 2, pi / 2, 8.67, 6.22, 3.92, 0x41689c, 0xb83343);
  chalet(12, 2, -pi / 2, 8.67, 6.78, 3.5, 0xb85634, 0x205d61);
  chalet(-12, 11, pi / 2, 8.67, 6.48, 3.43, 0x278678, 0xb73442);
  chalet(12, 11, -pi / 2, 8.67, 6.33, 3.61, 0x904368, 0x22666d);
  chalet(-12,22,pi/2,10.6,5.7,3.8,0x296858,0xae2c34);
  chalet(12,22,-pi/2,10.6,5.8,4.2,0x86364b,0x16496d);
  frame.identity();
  // Snow-covered stone lanes and warm light across the paths.
  for(const s of sides){
    for(let j=0;j<57;j++){
      const z=j*.57-7;
      box(j%2?0xa9bad9:0xa2b4d2,8.35*s,.003,z,2.52,.012,.555);
      box(0xe4efff,7*s,.02,z,.11,.08,.56);
    }
    for(const z of [2,11,22])box(0xb4c5dc,10.6*s,.008,z,2.2,.015,2.22);
    for(const z of [17,25,30,34]){
      add('patch',0xffbc68,s*(z===17?5:3.5),.05,z,3.4,3.4,1,0,false,-pi/2);
    }
    for(const z of [18.5,26.8,31.9]){
      const x=s*5.25;
      for(const k of sides){
        box(timber,x,.265,z+k*.91,.41,.53,.14);
        box(oak,x+s*.3,.69,z+k*.91,.12,.87,.13);
      }
      for(let i=-1;i<=1;i++)box(oak,x+.21*i,.54,z,.195,.095,2.2);
      box(oak,x+s*.32,.94,z,.1,.32,2.25);
      ball(snow,x+s*.32,1.12,z,.13,.09,1.24);
      ball(snow,x,.605,z+.62,.34,.12,.55);
    }
    for(let i=0;i<18;i++)ball(snow,s*7.26,.015,27+i*.47,.88,.38+.16*Math.cos(i),.86);
  }
  for(let i=0;i<38;i++){
    const z=13+i*.59;
    for(const s of sides)box(i%2?0xafc2db:0xb6cae3,s*.99,.006,z,1.955,.018,.565);
  }
  box(0xb4c6df,0,.002,22,16,.014,2.33);
  box(0xb4c6df,0,.002,-6,16,.014,1.88);
  for(const z of [17,25,30,34])swag(0,3.27,z,z===17?10:7,.52,25);
  for(const s of sides){
    box(timber,2.32*s,2.15,34.8,.34,4.3,.34);
    box(gold,2.32*s,3.21,34.8,.46,.17,.46);
    ball(snow,2.32*s,4.35,34.8,.34,.22,.35);
  }
  box(timber,0,3.92,34.8,5.36,.62,.44);
  box(snow,0,4.28,34.8,5.43,.17,.49);
  swag(0,3.72,34.59,4.54,.45,23);
  chalet(0, -9, 0, 7.8, 6.94, 2.67, 0xcc7735, 0x862d40, true);

  // The clock stands above the square's spruce from the entrance viewpoint.
  box(0x912940, 0, 9.91, -1.392, 3.448, 5.79, 3.912);
  for (const s of sides) {
    box(cream, s * 1.574, 9.95, .63, .164, 5.536, .204);
    frame.setPosition(0, 0, -8.436);
    windowAt(s * .628, 8.649, .6, 1.14, 0, 0xffcf67);
    frame.setPosition(0, 0, -9);
  }
  for (const y of [9.51, 12.816]) {
    box(timber, 0, y, -1.376, 3.94, .262, 4.46);
    box(snow, 0, y + .181, -1.376, 4.023, .128, 4.55);
  }
  add('spire', slate, 0, 14.781, -1.38, 2.845, 3.56, 2.903);
  add('spire', snow, 0, 15.394, -1.38, 2.469, 3.132, 2.552);
  ball(gold, 0, 16.985, -1.38, .216);
  disc(0, 11.15, .619, 1.409, timber);
  disc(0, 11.15, .689, 1.307, gold);
  disc(0, 11.15, .758, 1.172, 0xffde87, true);
  for (let j = 0; j < 12; j++) {
    const a = j * pi / 6;
    box(slate, Math.sin(a), 11.15 + Math.cos(a), .818, .077, j % 3 ? .17 : .26, .055, -a);
  }
  ball(timber, 0, 11.15, .953, .113);
  halo(0, 11.15, .978, 4.617, 0xffbc55, .3);
  for (const { shape, lit, parts } of batches.values()) {
    const material = shape === 'patch' ? pool : lit ? bright : matte;
    const mesh = new T.InstancedMesh(geometry[shape], material, parts.length);
    parts.forEach(([matrix, color], i) => {
      mesh.setMatrixAt(i, matrix);
      mesh.setColorAt(i, new T.Color(color));
    });
    scene.add(mesh);
  }
  function hand(length, thickness, z) {
    const pivot = new T.Group();
    pivot.position.set(0, 11.15, -9 + z);
    const bar = new T.Mesh(geometry.box, new T.MeshBasicMaterial({ color: slate }));
    bar.position.y = length * .415;
    bar.scale.set(thickness, length, .044);
    pivot.add(bar);
    scene.add(pivot);
    return pivot;
  }
  const hour = hand(.766, .119, .865), minute = hand(.966, .072, .928);
  function tick(minutes) {
    minute.rotation.z = -minutes * pi / 30;
    hour.rotation.z = minute.rotation.z / 12;
  }
  tick(0);
  return tick;
}
