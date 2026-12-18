(function () {
const introChapters = [
  {
    name: 'Drowned Market', sky: 0x183744, stone: 0x628c91, accent: 0x73ead8,
    story: 'Mara: The sea took our streets, not our city. Its lighthouse has gone dark. Pip, follow the old tram road and wake the market relay.',
    map: [
      '~~~~~~~~~~~~~~~',
      '~~..C...~...R~~',
      '~~.###..~.##.~~',
      '~~......~....~~',
      '~~.~~~.......~~',
      '~~...~.#####.~~',
      '~~...~.......~~',
      '~~~~.~.~~~~.~~~',
      '~~.....~..C..~~',
      '~~.###...###.~~',
      '~~S..........~~',
      '~~~~~~~~~~~~~~~'
    ]
  },
  {
    name: 'Glass Gardens', sky: 0x18263f, stone: 0x53578b, accent: 0xb2a5ff,
    story: 'Market relay: I heard the ferry. It answered with three bells. The garden drones never got the evacuation order. Their pink lights mean danger.',
    map: [
      '~~~~~~~~~~~~~~~',
      '~~C....~....R~~',
      '~~.###.~.###.~~',
      '~~...~.~.....~~',
      '~~~~.~...~~~.~~',
      '~~...~~~~~...~~',
      '~~.....D.....~~',
      '~~.###...###.~~',
      '~~...~~~~~...~~',
      '~~~~.......C.~~',
      '~~S..#####...~~',
      '~~~~~~~~~~~~~~~'
    ]
  },
  {
    name: 'The Lantern', sky: 0x352439, stone: 0x775975, accent: 0xffb697,
    story: 'Mara: Those cells carry the city archive, including my mother''s voice. There is only enough charge for one transmission. Get to the lantern; we''ll decide there.',
    map: [
      '~~~~~~~~~~~~~~~',
      '~~C...#R#...C~~',
      '~~.##..d..##.~~',
      '~~....~.~....~~',
      '~~~.~.....~.~~~',
      '~~..~.###.~..~~',
      '~~.....D.....~~',
      '~~.~~.###.~~.~~',
      '~~.##.....##.~~',
      '~~.....D.....~~',
      '~~.....S.....~~',
      '~~~~~~~~~~~~~~~'
    ]
  }
];

const colorPalettes = [
  {sky: 0x183744, stone: 0x628c91, accent: 0x73ead8},
  {sky: 0x18263f, stone: 0x53578b, accent: 0xb2a5ff},
  {sky: 0x352439, stone: 0x775975, accent: 0xffb697},
  {sky: 0x1a2f3f, stone: 0x4a6b7d, accent: 0x6dd5e8},
  {sky: 0x2d1b2e, stone: 0x6b4c7a, accent: 0xd4a5ff},
  {sky: 0x3a2817, stone: 0x8b6f47, accent: 0xffb366},
  {sky: 0x1f2f38, stone: 0x5a7a8f, accent: 0x7cddff}
];

function generateRandomMap(levelIndex, seed) {
  const rng = (s) => {
    const x = Math.sin(s) * 10000;
    return x - Math.floor(x);
  };
  const width = 15, height = 12;
  const map = [];
  for (let z = 0; z < height; z++) map.push('~'.repeat(width));
  
  const baseComplexity = Math.floor(levelIndex / 10);
  const cellCount = Math.min(5, 2 + Math.floor(levelIndex / 5));
  const droneCount = Math.min(4, 1 + Math.floor(levelIndex / 8));
  
  let attempts = 0;
  let startPos, relayPos, cellPositions = [], dronePositions = [];
  
  while (attempts < 50) {
    startPos = {x: 2 + Math.floor(rng(seed + attempts) * 11), z: 10};
    relayPos = {x: 2 + Math.floor(rng(seed + attempts + 100) * 11), z: 1};
    
    if (Math.abs(startPos.x - relayPos.x) > 4) {
      cellPositions = [];
      dronePositions = [];
      
      for (let i = 0; i < cellCount; i++) {
        const cx = 2 + Math.floor(rng(seed + attempts + 200 + i * 50) * 11);
        const cz = 3 + Math.floor(rng(seed + attempts + 300 + i * 50) * 8);
        if (Math.hypot(cx - startPos.x, cz - startPos.z) > 1 && 
            Math.hypot(cx - relayPos.x, cz - relayPos.z) > 1) {
          cellPositions.push({x: cx, z: cz});
        }
      }
      
      for (let i = 0; i < droneCount; i++) {
        const dx = 3 + Math.floor(rng(seed + attempts + 400 + i * 50) * 9);
        const dz = 3 + Math.floor(rng(seed + attempts + 500 + i * 50) * 6);
        dronePositions.push({x: dx, z: dz, horizontal: rng(seed + 600 + i) > 0.5});
      }
      
      if (cellPositions.length === cellCount && dronePositions.length === droneCount) break;
    }
    attempts++;
  }
  
  const mapArray = map.map(r => [...r]);
  mapArray[startPos.z][startPos.x] = 'S';
  mapArray[relayPos.z][relayPos.x] = 'R';
  cellPositions.forEach(p => { mapArray[p.z][p.x] = 'C'; });
  dronePositions.forEach(p => { mapArray[p.z][p.x] = p.horizontal ? 'D' : 'd'; });
  
  for (let z = 1; z < height - 1; z++) {
    for (let x = 1; x < width - 1; x++) {
      if (mapArray[z][x] !== '~') continue;
      const r = rng(seed * 1000 + x * 71 + z * 113);
      const complexity = 0.15 + baseComplexity * 0.05;
      if (r < complexity && Math.abs(x - startPos.x) > 2 && Math.abs(x - relayPos.x) > 2) {
        mapArray[z][x] = r < complexity * 0.3 ? '#' : '.';
      }
    }
  }
  
  return mapArray.map(r => r.join(''));
}

function generateChapter(levelIndex) {
  const seed = levelIndex + 12345;
  const palette = colorPalettes[levelIndex % colorPalettes.length];
  const map = generateRandomMap(levelIndex, seed);
  const storyVariations = [
    'Mara: Every district strengthens the signal. Keep gathering the power cells and push forward.',
    'Pip: I am receiving stronger signals now. The relay network is becoming active.',
    'Archive: Incoming data confirmed. Continue the restoration sequence.',
    'Mara: The lighthouse grows brighter with each relay. You''re doing well, Pip.',
    'Relay network: Synchronization in progress. Collect the power cells to continue.',
    'Archive system: Signal propagation increasing. Push onwards.',
    'Mara: I can almost see the lighthouse beacon now. Keep going, Pip.',
    'Pip: The power cells are resonating with the relay network. Progress confirmed.'
  ];
  
  const story = storyVariations[levelIndex % storyVariations.length];
  const name = `District ${levelIndex + 1}`;
  
  return {name, story, map, ...palette};
}

function getChapter(index) {
  if (index < introChapters.length) return introChapters[index];
  return generateChapter(index);
}

const chapters = introChapters;
const endings = [
  ['Guide the ferry', 'A white beam cuts the fog. The ferry answers three times, then comes safely home. The archive goes quiet. On the dock, Mara begins to tell the stories herself.'],
  ['Broadcast the archive', 'The ferry drops anchor until dawn. Across the bay, radios fill with market songs and familiar voices. Mara hears her mother laugh, and this time the whole city hears it too.']
];

G.tr({
  'The Last Light': 'Az utolsó fény',
  'Pilot a rover through a flooded city and decide what its lighthouse will save.': 'Irányíts egy robotot az elárasztott városban, és döntsd el, mit mentsen meg a világítótorony.',
  'Drowned Market': 'Elsüllyedt piac',
  'Glass Gardens': 'Üvegkertek',
  'The Lantern': 'A lámpaház',
  'Mara: The sea took our streets, not our city. Its lighthouse has gone dark. Pip, follow the old tram road and wake the market relay.': 'Mara: A tenger elvitte az utcáinkat, de a városunkat nem. Kialudt a világítótorony. Pip, kövesd a régi villamossíneket, és indítsd újra a piaci átjátszót.',
  'Market relay: I heard the ferry. It answered with three bells. The garden drones never got the evacuation order. Their pink lights mean danger.': 'Piaci átjátszó: Hallottam a kompot. Három csengetéssel válaszolt. A kerti drónokhoz nem jutott el a kiürítési parancs. A rózsaszín fényük veszélyt jelez.',
  'Mara: Those cells carry the city archive, including my mother’s voice. There is only enough charge for one transmission. Get to the lantern; we’ll decide there.': 'Mara: A cellák őrzik a város archívumát, anyám hangjával együtt. Csak egy adásra van elég energiánk. Menj a lámpaházhoz, ott eldöntjük.',
  'Guide the ferry': 'Vezesd haza a kompot',
  'Broadcast the archive': 'Sugározd az archívumot',
  'A white beam cuts the fog. The ferry answers three times, then comes safely home. The archive goes quiet. On the dock, Mara begins to tell the stories herself.': 'Fehér fénysugár vág át a ködön. A komp háromszor jelez, majd épségben hazatér. Az archívum elhallgat. A kikötőben Mara maga kezdi mesélni a történeteket.',
  'The ferry drops anchor until dawn. Across the bay, radios fill with market songs and familiar voices. Mara hears her mother laugh, and this time the whole city hears it too.': 'A komp hajnalig lehorgonyoz. Az öböl túlpartján piaci dalok és ismerős hangok szólnak a rádiókból. Mara meghallja anyja nevetését, és most az egész város is hallja.',
  'Connecting to Pip…': 'Kapcsolódás Piphez…',
  'Unable to start 3D. Check that WebGL is available and try Restart.': 'Nem indult el a 3D. Ellenőrizd a WebGL-t, majd próbáld újra.',
  '3D connection lost. Use Restart to reconnect.': 'Megszakadt a 3D kapcsolat. Indítsd újra a játékot.',
  'CHAPTER {0} / {1}': '{0}. FEJEZET / {1}',
  'Cells {0}/{1}': 'Cellák {0}/{1}',
  'Recover the gold power cells.': 'Gyűjtsd össze az aranyszínű energiacellákat.',
  'Follow the signal to the relay.': 'Kövesd a jelet az átjátszóhoz.',
  'Drone hit. Returned to your last checkpoint.': 'Dróntalálat. Visszatértél az utolsó ellenőrzőponthoz.',
  'Link relay': 'Kapcsolódás',
  'Link the relay to complete the district.': 'Kapcsolódj az átjátszóhoz a körzet teljesítéséhez.',
  'Drag to drive · Arrows / WASD · E to link · F shows FPS': 'Húzd az irányításhoz · Nyilak / WASD · E a kapcsolódáshoz · F: FPS',
  '{0} fps · {1}': '{0} fps · {1}',
  'Low': 'Alacsony', 'Medium': 'Közepes', 'High': 'Magas', 'Ultra': 'Ultra', 'Max': 'Max',
  'Deploy Pip': 'Pip indítása',
  'One transmission left': 'Egy adás maradt',
  'Choose the final transmission.': 'Válaszd ki az utolsó adást.',
  'Transmission sent.': 'Az adás elküldve.',
  'Mara: Light the channel now, or send our archive to every radio on the coast. I trust you, Pip.': 'Mara: Világítsd meg most a hajóutat, vagy küldd el az archívumot a part összes rádiójára. Bízom benned, Pip.',
  'Continue to infinite districts': 'Folytatás az végtelen körzetekben',
  'Infinite': 'Végtelen',
  'Play again': 'Új játék'
});

const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const tile = (map, x, z) => map[z] && map[z][x];
const floor = c => c != null && c !== '~' && c !== '#';
function mission(chapter) {
  const {map} = chapter, cells = [], drones = [];
  let start, relay;
  map.forEach((row, z) => [...row].forEach((c, x) => {
    const p = {x, z};
    if (c === 'S') start = p;
    if (c === 'R') relay = p;
    if (c === 'C') cells.push({...p, found: false});
    if (c === 'D' || c === 'd') {
      const vertical = c === 'd', axis = vertical ? 'z' : 'x', origin = p[axis];
      const open = n => floor(vertical ? tile(map, x, n) : tile(map, n, z));
      let a = origin, b = origin;
      while (open(a - 1)) a--;
      while (open(b + 1)) b++;
      drones.push({...p, axis, middle: (a + b) / 2, span: (b - a) / 2, phase: x + z});
    }
  }));
  return {map, player: {...start}, checkpoint: start, relay, cells, drones, time: 0, shield: 0, count: 0};
}

function step(state, dx, dz, dt) {
  const {player, map} = state, speed = 4.1 * dt / Math.max(1, Math.hypot(dx, dz));
  const fits = (x, z) => [-.24, .24].every(i => [-.24, .24].every(j => floor(tile(map, Math.round(x + i), Math.round(z + j)))));
  if (fits(player.x + dx * speed, player.z)) player.x += dx * speed;
  if (fits(player.x, player.z + dz * speed)) player.z += dz * speed;
  state.time += dt;
  state.shield = Math.max(0, state.shield - dt);
  for (const drone of state.drones) {
    drone[drone.axis] = drone.middle + Math.sin(state.time * 1.15 + drone.phase) * drone.span;
  }
  if (!state.shield && state.drones.some(drone => distance(player, drone) < .57)) {
    Object.assign(player, state.checkpoint);
    state.shield = 2.2;
    return 'hit';
  }
  for (const cell of state.cells) if (!cell.found && distance(player, cell) < .52) {
    cell.found = true;
    state.count++;
    state.checkpoint = {x: cell.x, z: cell.z};
    return 'cell';
  }
}

const canLink = s => s.count === s.cells.length && distance(s.player, s.relay) < 1;

// Quality ladder. The governor climbs while frames stay at full speed and steps down
// (never to retry that level) on sustained slow frames, so each device settles at the
// richest level it can hold without dropping frames.
const quality = [
  {name: 'Low', ratio: 1, pixels: 300000, shadow: 0, rain: 200},
  {name: 'Medium', ratio: 1.35, pixels: 520000, shadow: 0, rain: 450},
  {name: 'High', ratio: 1.75, pixels: 700000, shadow: 512, rain: 750},
  {name: 'Ultra', ratio: 2, pixels: 900000, shadow: 1024, rain: 1100},
  {name: 'Max', ratio: 3, pixels: 1500000, shadow: 2048, rain: 1600}
];
function pixelRatio(w, h, deviceRatio, q) {
  return Math.min(deviceRatio, q.ratio, Math.sqrt(q.pixels / (w * h)));
}
const governor = (level = 2) => ({level, cap: quality.length - 1, sum: 0, n: 0, drops: 0, slow: 0, smooth: 0, settle: 1, fps: 0});
function tune(g, ms) {
  if (ms > 250) return false; // stalls (tab switch, shader compile) are not representative
  g.sum += ms;
  g.n++;
  if (ms > 25) g.drops++;
  if (g.sum < 1000) return false;
  const avg = g.sum / g.n, dropRate = g.drops / g.n;
  g.fps = Math.round(1000 / avg);
  g.sum = g.n = g.drops = 0;
  if (g.settle > 0) { g.settle--; return false; }
  if (avg > 19.5 || dropRate > .1) {
    g.smooth = 0;
    if (++g.slow < 2 || g.level === 0) return false;
    g.cap = --g.level;
    g.slow = 0;
    g.settle = 1;
    return true;
  }
  g.slow = 0;
  if (avg < 17.6 && dropRate < .03) {
    if (++g.smooth >= 4 && g.level < g.cap) {
      g.level++;
      g.smooth = 0;
      g.settle = 1;
      return true;
    }
  } else g.smooth = 0;
  return false;
}

G.lastLight = {chapters, mission, step, canLink, quality, pixelRatio, governor, tune};

function glowTexture(T) {
  const c = document.createElement('canvas'), x = c.getContext('2d');
  c.width = c.height = 64;
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(.3, 'rgba(255,255,255,.4)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  return new T.CanvasTexture(c);
}

function district(T, chapter, chapterIndex, state, scene) {
  const group = new T.Group(), resources = new Set(), batches = [];
  scene.add(group);
  scene.background = new T.Color(chapter.sky);
  scene.fog = new T.FogExp2(chapter.sky, .058);
  const geometry = g => (resources.add(g), g);
  const material = (color, lit) => {
    const m = lit ? new T.MeshLambertMaterial({color}) : new T.MeshBasicMaterial({color});
    resources.add(m);
    return m;
  };
  const glowMap = glowTexture(T);
  resources.add(glowMap);
  const glow = (color, parent, x, y, z, size, opacity = .8) => {
    const m = new T.SpriteMaterial({map: glowMap, color, opacity, blending: T.AdditiveBlending, transparent: true, depthWrite: false});
    resources.add(m);
    const s = new T.Sprite(m);
    s.position.set(x, y, z);
    s.scale.setScalar(size);
    parent.add(s);
    return s;
  };
  const box = geometry(new T.BoxGeometry()), gem = geometry(new T.OctahedronGeometry(.27)),
    ring = geometry(new T.TorusGeometry(.36, .035, 5, 20)), ball = geometry(new T.IcosahedronGeometry(.24, 1)),
    tower = geometry(new T.CylinderGeometry(.3, .5, 4, 14)), band = geometry(new T.CylinderGeometry(.42, .44, .32, 14)),
    cone = geometry(new T.ConeGeometry(1.3, 15, 18, 1, true).translate(0, -7.5, 0).rotateZ(Math.PI / 2));
  const stone = material(chapter.stone, true), dark = material(0x243546, true), ivory = material(0xdce9ee, true),
    red = material(0xb5475a, true), wood = material(0x5b4636, true),
    gold = material(0xffcd6a), aqua = material(chapter.accent), danger = material(0xff598a);
  const mesh = (g, m, parent, x, y, z, w = 1, h = 1, d = 1, shadow = true) => {
    const o = new T.Mesh(g, m);
    o.position.set(x, y, z);
    o.scale.set(w, h, d);
    o.castShadow = shadow;
    parent.add(o);
    return o;
  };

  // Water: vertex waves on the GPU, Phong for moving specular glints from sun, lamps and headlight.
  const waterTime = {value: 0};
  const water = new T.MeshPhongMaterial({
    color: new T.Color(chapter.sky).lerp(new T.Color(chapter.accent), .16), specular: 0x9fc3d0, shininess: 70
  });
  water.onBeforeCompile = s => {
    s.uniforms.time = waterTime;
    s.vertexShader = 'uniform float time;\n' + s.vertexShader
      .replace('#include <beginnormal_vertex>', `
        float k1 = position.x * 1.3 + time * 1.1, k2 = position.z * 1.7 - time * 1.4, k3 = (position.x + position.z) * 2.3 + time * 1.9;
        float wave = sin(k1) * .06 + sin(k2) * .045 + sin(k3) * .025;
        vec3 objectNormal = normalize(vec3(-(cos(k1) * .078 + cos(k3) * .0575), 1.0, -(cos(k2) * .0765 + cos(k3) * .0575)));
        #ifdef USE_TANGENT
          vec3 objectTangent = vec3(tangent.xyz);
        #endif`)
      .replace('#include <begin_vertex>', 'vec3 transformed = vec3(position.x, position.y + wave, position.z);');
  };
  water.customProgramCacheKey = () => 'lastlight-water';
  resources.add(water);
  const sea = new T.Mesh(geometry(new T.PlaneGeometry(44, 40, 88, 80).rotateX(-Math.PI / 2)), water);
  sea.position.set(7, -.3, 3.5);
  sea.receiveShadow = true;
  group.add(sea);

  const tiles = [], blocks = [], trim = [], strips = [], windows = [], debris = [];
  state.map.forEach((row, z) => [...row].forEach((c, x) => {
    const n = (x * 47 + z * 113) % 19;
    if (c === '~') {
      if (n % 4 === 0) debris.push({x: x + n / 40 - .2, z: z + (n % 7) / 14 - .2, phase: n, size: .14 + n / 90});
      return;
    }
    tiles.push([x, -.12, z, 1, .24, 1, n]);
    if (c === '#') {
      const h = .95 + n * .12;
      blocks.push([x, h / 2, z, .84, h, .82, n]);
      trim.push([x, h, z, .91, .095, .89, n]);
      for (let i = 0, y = .4; y < h - .12; i++, y += .35) {
        const lights = (n + i * 5) % 7 === 0 ? windows : strips;
        lights.push([x, y, z, .47, .045, .834]);
        lights.push([x, y, z, .854, .045, .28]);
      }
    } else {
      if (c === '.' && n % 3 === 0) trim.push([x, .006, z, .58, .012, .032]);
      if ([x - 1, x + 1].some(i => tile(state.map, i, z) === '~')) {
        const side = tile(state.map, x - 1, z) === '~' ? -1 : 1;
        trim.push([x + side * .465, .025, z, .055, .05, .96]);
      }
    }
  }));
  const dummy = new T.Object3D(), shade = new T.Color();
  for (const [items, m, cast] of [[tiles, stone, false], [blocks, stone, true], [trim, dark, true], [strips, aqua, false], [windows, gold, false]]) {
    const batch = new T.InstancedMesh(box, m, items.length);
    items.forEach(([x, y, z, w, h, d, n], i) => {
      dummy.position.set(x, y, z);
      dummy.scale.set(w, h, d);
      dummy.updateMatrix();
      batch.setMatrixAt(i, dummy.matrix);
      if (n != null) batch.setColorAt(i, shade.setScalar(.68 + n * .025));
    });
    batch.castShadow = cast;
    batch.receiveShadow = true;
    group.add(batch);
    batches.push(batch);
  }
  const flotsam = new T.InstancedMesh(box, wood, debris.length);
  flotsam.castShadow = true;
  group.add(flotsam);
  batches.push(flotsam);

  // Rain: positions wrap around the rover entirely in the vertex shader, so it costs no CPU.
  const drops = quality[quality.length - 1].rain, rainPositions = new Float32Array(drops * 3), rainSpeed = new Float32Array(drops);
  for (let i = 0; i < drops; i++) {
    rainPositions.set([Math.random() * 18, Math.random() * 8, Math.random() * 18], i * 3);
    rainSpeed[i] = 7 + Math.random() * 4;
  }
  const rainGeometry = geometry(new T.BufferGeometry());
  rainGeometry.setAttribute('position', new T.BufferAttribute(rainPositions, 3));
  rainGeometry.setAttribute('speed', new T.BufferAttribute(rainSpeed, 1));
  const rainUniforms = {time: waterTime, center: {value: new T.Vector3()}, scale: {value: 100}, color: {value: new T.Color(0xc8e6f0)}};
  const rainMaterial = new T.ShaderMaterial({
    uniforms: rainUniforms, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `uniform float time, scale; uniform vec3 center; attribute float speed; varying float fade;
      void main() {
        vec3 p = vec3(center.x + mod(position.x - center.x + 9.0, 18.0) - 9.0, mod(position.y - time * speed, 8.0) - .3,
          center.z + mod(position.z - center.z + 9.0, 18.0) - 9.0);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        fade = clamp(p.y * 2.0, 0.0, 1.0);
        gl_PointSize = scale / -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `uniform vec3 color; varying float fade;
      void main() {
        float d = abs(gl_PointCoord.x - .5);
        if (d > .06) discard;
        gl_FragColor = vec4(color, (1.0 - gl_PointCoord.y * .7) * .42 * fade);
      }`
  });
  resources.add(rainMaterial);
  const rain = new T.Points(rainGeometry, rainMaterial);
  rain.frustumCulled = false;
  group.add(rain);

  const rover = new T.Group();
  rover.rotation.order = 'YXZ';
  group.add(rover);
  mesh(box, ivory, rover, 0, .24, 0, .49, .24, .54);
  mesh(box, aqua, rover, 0, .29, -.225, .33, .09, .11);
  for (const x of [-.25, .25]) mesh(box, dark, rover, x, .13, 0, .14, .23, .62);
  mesh(box, dark, rover, .12, .43, .11, .03, .22, .03);
  mesh(ball, gold, rover, .12, .55, .11, .19, .19, .19);
  glow(0xffcd6a, rover, .12, .55, .11, .55, .7);
  const headlight = new T.SpotLight(0xfff1d6, 9, 7, .62, .55, 2);
  headlight.position.set(0, .4, -.25);
  headlight.target.position.set(0, -.6, -3);
  rover.add(headlight, headlight.target);
  const shieldRing = mesh(ring, aqua, rover, 0, .055, 0, 1.25, 1.25, 1, false);
  shieldRing.rotation.x = -Math.PI / 2;

  const cells = state.cells.map(({x, z}) => {
    mesh(box, dark, group, x, .05, z, .55, .1, .55);
    mesh(ring, gold, group, x, .13, z, 1, 1, 1, false).rotation.x = -Math.PI / 2;
    const o = mesh(gem, gold, group, x, .55, z);
    glow(0xffb84a, o, 0, 0, 0, 1.6, .75);
    return o;
  });
  const {x, z} = state.relay;
  mesh(box, dark, group, x, .11, z, .84, .22, .84);
  mesh(box, ivory, group, x, .63, z, .32, 1.06, .32);
  mesh(box, dark, group, x, .94, z, .64, .22, .64);
  const lantern = mesh(gem, aqua, group, x, 1.26, z, 1.35, 1.35, 1.35, false);
  const lanternGlow = glow(chapter.accent, group, x, 1.26, z, 2.4, .5);
  const relayLight = new T.PointLight(chapter.accent, 5, 6, 2);
  relayLight.position.set(x, 1.5, z);
  group.add(relayLight);
  const halo = mesh(ring, aqua, group, x, 1.24, z, 1.65, 1.65, 1, false);
  halo.rotation.x = -Math.PI / 2;
  const beam = mesh(gem, aqua, group, x, 2.45, z, .55, 4.8, .55, false);
  beam.visible = false;

  // The dark lighthouse on the horizon brightens with every restored district.
  const lighthouse = new T.Group();
  lighthouse.position.set(7, 0, -4.5);
  group.add(lighthouse);
  mesh(box, dark, lighthouse, 0, -.1, 0, 2.2, .5, 2.2);
  mesh(tower, ivory, lighthouse, 0, 2, 0);
  for (const y of [1.1, 2.6]) mesh(band, red, lighthouse, 0, y, 0);
  mesh(box, dark, lighthouse, 0, 4.1, 0, .9, .2, .9);
  const lampMaterial = material(new T.Color(0x2b3444).lerp(new T.Color(0xfff2c4), chapterIndex / 3));
  mesh(gem, lampMaterial, lighthouse, 0, 4.5, 0, 1.3, 1.3, 1.3, false);
  const lampGlow = glow(0xfff2c4, lighthouse, 0, 4.5, 0, 3.5, chapterIndex * .22);
  const sweep = new T.Group();
  sweep.position.y = 4.5;
  lighthouse.add(sweep);
  const beamMaterial = new T.MeshBasicMaterial({color: 0xfff2c4, transparent: true, opacity: .2, blending: T.AdditiveBlending,
    depthWrite: false, side: T.DoubleSide, fog: false});
  resources.add(beamMaterial);
  for (const turn of [0, Math.PI]) {
    const o = mesh(cone, beamMaterial, sweep, 0, 0, 0, 1, 1, 1, false);
    o.rotation.y = turn;
  }
  sweep.visible = false;
  const pulses = [0, 1, 2].map(() => {
    const o = mesh(ring, gold, lighthouse, 0, 4.5, 0, 1, 1, 1, false);
    o.rotation.x = -Math.PI / 2;
    o.visible = false;
    return o;
  });

  const drones = state.drones.map(() => {
    const o = new T.Group();
    group.add(o);
    mesh(ball, danger, o, 0, 0, 0, 1.4, .75, 1);
    mesh(box, dark, o, 0, 0, 0, .82, .08, .12);
    mesh(ring, danger, o, 0, -.45, 0, 1.55, 1.55, 1, false).rotation.x = -Math.PI / 2;
    glow(0xff598a, o, 0, 0, 0, 1.5, .55);
    const light = new T.PointLight(0xff598a, 3.5, 3.5, 2);
    light.position.y = -.2;
    o.add(light);
    return o;
  });

  let clock = 0;
  return {
    rainUniforms,
    setQuality(q) { rainGeometry.setDrawRange(0, q.rain); },
    draw(dx, dz, dt) {
      const {player, time, shield} = state;
      clock += dt;
      waterTime.value = clock;
      rainUniforms.center.value.set(player.x, 0, player.z);
      rover.position.set(player.x, Math.sin(time * 12) * .025 * Math.min(1, Math.hypot(dx, dz)), player.z);
      if (dx || dz) {
        const turn = Math.atan2(-dx, -dz) - rover.rotation.y;
        rover.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * .2;
      }
      shieldRing.visible = shield > 0 && Math.floor(clock * 10) % 2 === 0;
      cells.forEach((o, i) => {
        o.visible = !state.cells[i].found;
        o.rotation.y = clock * 2 + i;
        o.position.y = .55 + Math.sin(clock * 3 + i) * .12;
      });
      debris.forEach((d, i) => {
        dummy.position.set(d.x, -.27 + Math.sin(clock * 1.4 + d.phase) * .05, d.z);
        dummy.rotation.set(Math.sin(clock + d.phase) * .15, d.phase + clock * .1, 0);
        dummy.scale.set(d.size * 2.4, d.size * .5, d.size);
        dummy.updateMatrix();
        flotsam.setMatrixAt(i, dummy.matrix);
      });
      flotsam.instanceMatrix.needsUpdate = true;
      const powered = state.count === cells.length;
      halo.visible = powered;
      halo.position.y = .4 + (clock * .65 % 1) * 1.45;
      lantern.rotation.y = clock * 1.4;
      relayLight.intensity = powered ? 7 + Math.sin(clock * 6) * 2 : 2.5;
      lanternGlow.material.opacity = powered ? .85 : .35;
      if (state.transmission != null) {
        beam.material = state.transmission === 0 ? aqua : gold;
        beam.visible = true;
        lampGlow.material.opacity = 1;
        lampGlow.scale.setScalar(4.5 + Math.sin(clock * 3) * .6);
        sweep.visible = state.transmission === 0;
        sweep.rotation.y = clock * 1.3;
        pulses.forEach((o, i) => {
          const k = (clock * .45 + i / 3) % 1;
          o.visible = state.transmission === 1;
          o.scale.setScalar(1 + k * 18);
          o.position.y = 4.5 - k * 4;
        });
      }
      drones.forEach((o, i) => {
        o.position.set(state.drones[i].x, .53 + Math.sin(clock * 5 + i) * .07, state.drones[i].z);
        o.rotation.y = clock * 4 + i;
      });
    },
    dispose() {
      group.removeFromParent();
      batches.forEach(o => o.dispose());
      resources.forEach(o => o.dispose());
    }
  };
}

G.register({
  id: 'lastlight3d', name: 'The Last Light', icon: '\u{1f4a1}', d3: true, mp: false,
  desc: '3D adventure - solve puzzles',
  async start(root) {
    const {h, t} = G, loading = G.status(root);
    loading(t('Connecting to Pip…'));
    let active = true;
    G.onExit(() => { active = false; });
    let T, renderer;
    try {
      T = await G.three();
      if (!active) return;
      renderer = new T.WebGLRenderer({antialias: false, alpha: false, powerPreference: 'high-performance'});
    } catch (error) {
      if (!active) return;
      console.error('The Last Light: WebGL initialization failed', error);
      loading(t('Unable to start 3D. Check that WebGL is available and try Restart.'));
      return;
    }
    loading('');
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    const canvas = renderer.domElement, viewport = h('div', {class: 'lastlight-view'}, canvas);
    const log = h('span'), count = h('span'), perf = h('span', {class: 'lastlight-perf', hidden: ''});
    const signal = h('span', {class: 'lastlight-signal', 'aria-hidden': 'true'}, '↑');
    const card = h('div', {class: 'lastlight-card'});
    const objective = h('p', {class: 'lastlight-objective', role: 'status'});
    const link = h('button', {class: 'btn', onclick: connect, disabled: ''}, t('Link relay'));
    const game = h('section', {class: 'lastlight'}, viewport,
      h('div', {class: 'lastlight-footer'}, objective, link),
      h('p', {class: 'lastlight-help'}, t('Drag to drive · Arrows / WASD · E to link · F shows FPS')));
    const badge = h('div', {class: 'lastlight-badge', onclick: () => { perf.hidden = !perf.hidden; }}, log, count, perf);
    const hud = h('div', {class: 'lastlight-hud'}, badge, signal);
    viewport.append(hud, card);
    root.replaceChildren(game);
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(51, 1, .1, 39);
    const target = new T.Vector3(), follow = new T.Vector3();
    scene.add(new T.HemisphereLight(0xffe6d5, 0x63668d, 1.45));
    const sun = new T.DirectionalLight(0xffe3c9, 1.25);
    Object.assign(sun.shadow.camera, {left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 32});
    sun.shadow.bias = -.0015;
    sun.shadow.normalBias = .02;
    scene.add(sun, sun.target);
    let index, state, art, playing = false, lost = false, dirty = true;
    let last = 0;
    const perfGovernor = governor();
    let pointer = null, originX = 0, originY = 0, dx = 0, dz = 0;
    const keys = new Set(), directions = {
      ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0],
      ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1]
    };
    const clearInput = () => { keys.clear(); pointer = null; dx = dz = 0; };
    function applyQuality() {
      const q = quality[perfGovernor.level];
      sun.castShadow = q.shadow > 0;
      if (q.shadow && sun.shadow.mapSize.x !== q.shadow) {
        sun.shadow.mapSize.set(q.shadow, q.shadow);
        if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
      }
      if (art) art.setQuality(q);
      resize();
    }
    function resize() {
      const w = viewport.clientWidth, height = viewport.clientHeight;
      if (!w || !height || lost) return;
      const ratio = pixelRatio(w, height, devicePixelRatio || 1, quality[perfGovernor.level]);
      camera.aspect = w / height;
      camera.updateProjectionMatrix();
      renderer.setDrawingBufferSize(w, height, ratio);
      if (art) art.rainUniforms.scale.value = height * ratio * .11;
      dirty = true;
    }
    const observer = new ResizeObserver(resize);
    observer.observe(viewport);
    function panel(title, text, buttons) {
      playing = false;
      clearInput();
      link.disabled = true;
      card.replaceChildren(h('div', {}, h('h2', {}, t(title)), h('p', {}, t(text)),
        ...buttons.map(([label, fn]) => h('button', {class: 'btn', onclick: fn}, t(label)))));
      card.hidden = false;
      card.querySelector('button').focus({preventScroll: true});
    }
    function objectiveText(message) {
      const text = t(message || (canLink(state) ? 'Link the relay to complete the district.'
        : state.count === state.cells.length ? 'Follow the signal to the relay.' : 'Recover the gold power cells.'));
      if (objective.textContent !== text) objective.textContent = text;
    }
    function load(i) {
      index = i;
      const chapter = getChapter(i);
      if (art) art.dispose();
      state = mission(chapter);
      art = district(T, chapter, i, state, scene);
      applyQuality();
      follow.set(state.player.x, 0, state.player.z);
      game.style.setProperty('--signal', '#' + chapter.accent.toString(16));
      const displayIndex = i < introChapters.length ? `${i + 1} / ${introChapters.length}` : `${i + 1} ∞`;
      log.textContent = t('CHAPTER {0} / {1}', i + 1, 'Infinite');
      count.textContent = t('Cells {0}/{1}', 0, state.cells.length);
      objectiveText();
      dirty = true;
      panel(chapter.name, chapter.story, [['Deploy Pip', () => {
        card.hidden = true;
        canvas.focus({preventScroll: true});
        playing = true;
      }]]);
    }
    function connect() {
      if (!playing || !canLink(state)) return;
      if (index < introChapters.length - 1) load(index + 1);
      else if (index === introChapters.length - 1) {
        objectiveText('Choose the final transmission.');
        panel('One transmission left', 'Mara: Light the channel now, or send our archive to every radio on the coast. I trust you, Pip.',
          endings.map(([label, ending], choice) => [label, () => {
            state.transmission = choice;
            dirty = true;
            objectiveText('Transmission sent.');
            panel(label, ending, [['Continue to infinite districts', () => load(introChapters.length)]]);
          }]));
      } else {
        load(index + 1);
      }
    }
    const keydown = e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (key === 'f' && !e.repeat) { perf.hidden = !perf.hidden; return; }
      if (!playing) return;
      if (key === 'e' || Object.hasOwn(directions, key)) {
        e.preventDefault();
        if (key === 'e') { if (!e.repeat) connect(); }
        else keys.add(key);
      }
    };
    const keyup = e => keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key);
    canvas.tabIndex = 0;
    canvas.addEventListener('pointerdown', e => {
      if (!playing || pointer !== null || e.button !== 0) return;
      pointer = e.pointerId;
      canvas.setPointerCapture(pointer);
      originX = e.clientX;
      originY = e.clientY;
    });
    canvas.addEventListener('pointermove', e => {
      if (e.pointerId !== pointer) return;
      const x = e.clientX - originX, z = e.clientY - originY;
      const length = Math.hypot(x, z), amount = Math.max(0, Math.min(1, (length - 5) / 31));
      dx = length ? x / length * amount : 0;
      dz = length ? z / length * amount : 0;
    });
    const release = e => { if (pointer === e.pointerId) { pointer = null; dx = dz = 0; } };
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(event, release);
    canvas.addEventListener('webglcontextlost', () => {
      lost = true;
      playing = false;
      link.disabled = true;
      clearInput();
      card.replaceChildren(h('div', {}, h('p', {role: 'alert'}, t('3D connection lost. Use Restart to reconnect.'))));
      card.hidden = false;
    });
    const pauseMetrics = () => { clearInput(); last = 0; };
    addEventListener('keydown', keydown);
    addEventListener('keyup', keyup);
    addEventListener('blur', pauseMetrics);
    document.addEventListener('visibilitychange', pauseMetrics);
    G.onExit(() => {
      observer.disconnect();
      removeEventListener('keydown', keydown);
      removeEventListener('keyup', keyup);
      removeEventListener('blur', pauseMetrics);
      document.removeEventListener('visibilitychange', pauseMetrics);
      if (art) art.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    });
    load(0);
    G.loop(dt => {
      const animating = playing || state.transmission != null;
      if (lost || document.hidden || (!animating && !dirty)) { last = 0; return; }
      let x = dx, z = dz;
      if (playing) {
        for (const key of keys) { x += directions[key][0]; z += directions[key][1]; }
        const event = step(state, x, z, dt);
        if (event === 'cell') count.textContent = t('Cells {0}/{1}', state.count, state.cells.length);
        const ready = canLink(state);
        if (link.disabled === ready) link.disabled = !ready;
        objectiveText(state.shield > 1 ? 'Drone hit. Returned to your last checkpoint.' : null);
      }
      const p = state.player;
      let goal = state.relay, nearest = Infinity;
      for (const cell of state.cells) if (!cell.found) {
        const distanceToCell = distance(p, cell);
        if (distanceToCell < nearest) { goal = cell; nearest = distanceToCell; }
      }
      signal.style.transform = `rotate(${Math.atan2(goal.x - p.x, p.z - goal.z)}rad)`;
      if (state.transmission != null) target.set(7, 0, 1.5);
      else target.set(p.x, 0, p.z);
      follow.lerp(target, 1 - Math.exp(-dt * (state.transmission != null ? 1.5 : 9)));
      camera.position.set(follow.x, 9.4, follow.z + 5.4);
      camera.lookAt(follow.x, 0, follow.z - 1.9);
      sun.position.set(follow.x - 5, 11, follow.z + 6);
      sun.target.position.set(follow.x, 0, follow.z - 1);
      art.draw(x, z, dt);
      renderer.render(scene, camera);
      dirty = false;
      if (!animating) { last = 0; return; }
      const now = performance.now();
      if (last && tune(perfGovernor, now - last)) applyQuality();
      last = now;
      if (!perf.hidden) {
        const text = t('{0} fps · {1}', perfGovernor.fps, t(quality[perfGovernor.level].name));
        if (perf.textContent !== text) perf.textContent = text;
      }
    });
  }
});
})();
