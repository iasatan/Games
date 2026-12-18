if (typeof G !== 'undefined') G.tr({
  'Block Builder': '3D Építőjáték',
  'Minecraft-like 3D builder with rails and trains': 'Minecraft-szerű 3D építőjáték sínek és vonattal',
  'Build blocks, place rails, run trains!': 'Építs blokkokat, helyezz síneket, indíts vonatot!',
  'Place': 'Helyezés',
  'Remove': 'Eltávolítás',
  'Rail': 'Sín',
  'Train': 'Vonat',
  'Speed': 'Sebesség',
  'Slower': 'Lassabb',
  'Faster': 'Gyorsabb',
  'Clear': 'Törlés',
  'Save': 'Mentés',
  'Load': 'Betöltés',
  'Loading…': 'Betöltés…',
  '3D not available on this device': 'A 3D nem érhető el ezen az eszközön'
});

if (typeof G !== 'undefined') G.register({
  id: 'builder3d', 
  name: 'Block Builder', 
  icon: '🏗️', 
  mp: false, 
  d3: true, 
  desc: 'Minecraft-like 3D builder with rails and trains',
  start(root) {
    let dead = false, ctx = null;
    G.onExit(() => { dead = true; });
    const say = G.status(root), box = G.h('div', {class: 'row'});
    root.append(box);
    say(G.t('Loading…'));

    G.gl(root, {bg: 0x87ceeb, fov: 60, reserve: 300}).then(gl => {
      if (dead) return;
      ctx = gl;
      box.append(gl.canvas);

      const {THREE, renderer, scene, camera, canvas, w, h} = gl;

      // World state
      const world = {};
      let selectedMode = 'block';
      const colors = [0xff0000, 0x00ff00, 0x0000ff, 0xffff00, 0xff00ff, 0x00ffff, 0xffa500, 0x808080];
      let colorIdx = 3;
      let trainSpeed = 1;
      let trains = [];

      const getKey = (x, y, z) => `${x},${y},${z}`;
      const parseKey = key => key.split(',').map(Number);

      // Lighting
      scene.add(new THREE.AmbientLight(0xffffff, 0.6));
      const dl = new THREE.DirectionalLight(0xffffff, 0.8);
      dl.position.set(20, 30, 20);
      scene.add(dl);

      const meshGroup = new THREE.Group();
      scene.add(meshGroup);

      // Materials
      const materials = colors.map(c => new THREE.MeshLambertMaterial({color: c}));
      const railMaterial = new THREE.MeshStandardMaterial({color: 0x8b7355, metalness: 0.6, roughness: 0.4});
      const trainMaterial = new THREE.MeshLambertMaterial({color: 0xff0000});

      // Camera
      let yaw = 0.5, pitch = 0.5, dist = 25;
      const updateCamera = () => {
        camera.position.set(
          dist * Math.cos(pitch) * Math.sin(yaw),
          dist * Math.sin(pitch),
          dist * Math.cos(pitch) * Math.cos(yaw)
        );
        camera.lookAt(0, 2, 0);
      };
      updateCamera();

      // Ground
      const groundGeo = new THREE.PlaneGeometry(100, 100);
      const groundMat = new THREE.MeshLambertMaterial({color: 0x2d5016});
      const ground = new THREE.Mesh(groundGeo, groundMat);
      ground.rotation.x = -Math.PI / 2;
      ground.position.y = -0.5;
      scene.add(ground);

      // Create meshes
      const createBlockMesh = (x, y, z, cIdx) => {
        const geo = new THREE.BoxGeometry(1, 1, 1);
        const mesh = new THREE.Mesh(geo, materials[cIdx % materials.length]);
        mesh.position.set(x + 0.5, y + 0.5, z + 0.5);
        mesh.userData = {x, y, z, type: 'block'};
        return mesh;
      };

      const createRailMesh = (x, y, z) => {
        const railGeo = new THREE.BoxGeometry(0.3, 0.1, 0.3);
        const mesh = new THREE.Mesh(railGeo, railMaterial);
        mesh.position.set(x + 0.5, y + 0.1, z + 0.5);
        mesh.userData = {x, y, z, type: 'rail'};
        return mesh;
      };

      const createTrainMesh = () => {
        const trainGeo = new THREE.BoxGeometry(0.6, 0.6, 0.8);
        const mesh = new THREE.Mesh(trainGeo, trainMaterial);
        mesh.userData = {type: 'train', progress: 0, railPath: [], moving: false};
        meshGroup.add(mesh);
        trains.push(mesh.userData);
        return mesh;
      };

      // Build rail network path using BFS
      const buildRailPath = (startKey) => {
        const path = [parseKey(startKey)];
        const visited = new Set([startKey]);
        const queue = [startKey];
        const neighbor = (x, y, z) => {
          const neighbors = [];
          for (let dx = -1; dx <= 1; dx++) {
            for (let dy = -1; dy <= 1; dy++) {
              for (let dz = -1; dz <= 1; dz++) {
                if (Math.abs(dx) + Math.abs(dy) + Math.abs(dz) === 1) {
                  const nKey = getKey(x + dx, y + dy, z + dz);
                  if (world[nKey]?.type === 'rail' && !visited.has(nKey)) {
                    neighbors.push(nKey);
                    visited.add(nKey);
                  }
                }
              }
            }
          }
          return neighbors;
        };

        while (queue.length > 0) {
          const key = queue.shift();
          const [x, y, z] = parseKey(key);
          const neighbors = neighbor(x, y, z);
          for (const nKey of neighbors) {
            path.push(parseKey(nKey));
            queue.push(nKey);
          }
        }
        return path;
      };

      // Block operations
      const addBlock = (x, y, z) => {
        const key = getKey(x, y, z);
        if (!world[key]) {
          world[key] = {type: 'block', colorIdx};
          const mesh = createBlockMesh(x, y, z, colorIdx);
          meshGroup.add(mesh);
        }
      };

      const removeBlock = (x, y, z) => {
        const key = getKey(x, y, z);
        if (world[key]?.type === 'block') {
          delete world[key];
          const mesh = meshGroup.children.find(m => m.userData.x === x && m.userData.y === y && m.userData.z === z && m.userData.type === 'block');
          if (mesh) meshGroup.remove(mesh);
        }
      };

      const addRail = (x, y, z) => {
        const key = getKey(x, y, z);
        if (!world[key] || world[key].type === 'rail') {
          world[key] = {type: 'rail'};
          const mesh = createRailMesh(x, y, z);
          mesh.userData = {x, y, z, type: 'rail'};
          meshGroup.add(mesh);
        }
      };

      const removeRail = (x, y, z) => {
        const key = getKey(x, y, z);
        if (world[key]?.type === 'rail') {
          delete world[key];
          const mesh = meshGroup.children.find(m => m.userData.x === x && m.userData.y === y && m.userData.z === z && m.userData.type === 'rail');
          if (mesh) meshGroup.remove(mesh);
        }
      };

      const clearWorld = () => {
        Object.keys(world).forEach(key => delete world[key]);
        while (meshGroup.children.length) meshGroup.remove(meshGroup.children[0]);
        trains = [];
      };

      // Save/Load
      const saveWorld = () => {
        const data = {world};
        localStorage.setItem('builder3d_save', JSON.stringify(data));
        say(G.t('Save') + ' ✓');
      };

      const loadWorld = () => {
        try {
          const data = JSON.parse(localStorage.getItem('builder3d_save') || '{}');
          clearWorld();
          if (data.world) {
            Object.entries(data.world).forEach(([key, block]) => {
              const [x, y, z] = parseKey(key);
              if (block.type === 'block') addBlock(x, y, z);
              else if (block.type === 'rail') addRail(x, y, z);
            });
          }
          say(G.t('Load') + ' ✓');
        } catch (e) {
          say('Load failed');
        }
      };

      // Create train
      const createTrain = () => {
        const railKeys = Object.keys(world).filter(k => world[k].type === 'rail');
        if (railKeys.length === 0) {
          say('Need rails first!');
          return;
        }
        const path = buildRailPath(railKeys[0]);
        if (path.length > 1) {
          const mesh = createTrainMesh();
          mesh.userData.railPath = path;
          mesh.position.set(path[0][0] + 0.5, path[0][1] + 0.4, path[0][2] + 0.5);
          say('Train added! Press ENTER to start');
        }
      };

      // Update trains
      const updateTrains = (dt) => {
        for (const train of trains) {
          if (!train.moving || train.railPath.length < 2) continue;
          train.progress += trainSpeed * dt * 0.5;
          if (train.progress >= train.railPath.length - 1) train.progress = 0;

          const idx = Math.floor(train.progress);
          const nextIdx = (idx + 1) % train.railPath.length;
          const t = train.progress - idx;
          const [x1, y1, z1] = train.railPath[idx];
          const [x2, y2, z2] = train.railPath[nextIdx];

          const trainMesh = meshGroup.children.find(m => m.userData === train);
          if (trainMesh) {
            trainMesh.position.set(
              x1 + (x2 - x1) * t + 0.5,
              y1 + (y2 - y1) * t + 0.4,
              z1 + (z2 - z1) * t + 0.5
            );
          }
        }
      };

      // Input handling
      const ray = new THREE.Raycaster();
      const v2 = new THREE.Vector2();
      let dragging = false, lastDrag = {x: 0, y: 0};

      canvas.addEventListener('pointerdown', e => {
        e.preventDefault();
        try { canvas.setPointerCapture(e.pointerId); } catch (x) {}
        lastDrag = {x: e.clientX, y: e.clientY};
        dragging = true;

        v2.set(2 * (e.clientX / w - 0.5), -2 * (e.clientY / h - 0.5));
        ray.setFromCamera(v2, camera);
        const hits = ray.intersectObject(meshGroup);
        if (hits.length > 0) {
          const hit = hits[0];
          const {x, y, z} = hit.object.userData;
          if (selectedMode === 'block') {
            const normal = hit.face.normal;
            const nx = x + Math.round(normal.x);
            const ny = y + Math.round(normal.y);
            const nz = z + Math.round(normal.z);
            addBlock(nx, ny, nz);
          } else if (selectedMode === 'remove') {
            removeBlock(x, y, z);
          } else if (selectedMode === 'rail') {
            addRail(x, y, z);
          }
        }
      });

      canvas.addEventListener('pointermove', e => {
        if (!dragging) return;
        const dx = e.clientX - lastDrag.x;
        const dy = e.clientY - lastDrag.y;
        yaw -= dx * 0.005;
        pitch = Math.max(-1.3, Math.min(1.3, pitch + dy * 0.005));
        lastDrag = {x: e.clientX, y: e.clientY};
        updateCamera();
      });

      canvas.addEventListener('pointerup', () => { dragging = false; });

      // Controls UI
      const controls = G.h('div', {class: 'row'});
      
      const colorButtons = colors.map((c, i) => 
        G.h('button', {
          class: 'btn' + (i === colorIdx ? '' : ' alt'),
          style: `background-color: rgb(${(c >> 16) & 255}, ${(c >> 8) & 255}, ${c & 255}); width: 40px; height: 40px; padding: 0;`,
          onclick: () => {
            colorIdx = i;
            colorButtons.forEach(b => b.className = 'btn alt');
            colorButtons[i].className = 'btn';
          }
        }, '')
      );

      const btnMode = G.h('button', {
        class: 'btn',
        onclick: () => {
          const modes = ['block', 'remove', 'rail'];
          const idx = modes.indexOf(selectedMode);
          selectedMode = modes[(idx + 1) % modes.length];
          const labels = {block: '🧱', remove: '❌', rail: '🛤️'};
          btnMode.textContent = labels[selectedMode];
        }
      }, '🧱');

      const btnTrain = G.h('button', {class: 'btn alt', onclick: createTrain}, '🚂');
      
      const btnSpeed = G.h('button', {
        class: 'btn alt',
        onclick: () => {
          trainSpeed = (trainSpeed % 2) + 0.5;
          say('Speed: ' + trainSpeed.toFixed(1) + 'x');
        }
      }, '⚡');

      const btnStart = G.h('button', {
        class: 'btn alt',
        onclick: () => {
          if (trains.length > 0) {
            trains[trains.length - 1].moving = !trains[trains.length - 1].moving;
            btnStart.textContent = trains[trains.length - 1].moving ? '⏸' : '▶';
          }
        }
      }, '▶');

      const btnClear = G.h('button', {class: 'btn alt', onclick: clearWorld}, '🗑️');
      const btnSave = G.h('button', {class: 'btn alt', onclick: saveWorld}, '💾');
      const btnLoad = G.h('button', {class: 'btn alt', onclick: loadWorld}, '📂');

      controls.append(btnMode, ...colorButtons.slice(0, 4), btnTrain, btnStart, btnSpeed, btnClear, btnSave, btnLoad);
      root.insertBefore(controls, box);

      // Keyboard
      G.keys(key => {
        if (key === 'b') selectedMode = 'block';
        if (key === 'r') selectedMode = 'rail';
        if (key === 'x') selectedMode = 'remove';
        if (key === 't') createTrain();
        if (key === 'Enter' && trains.length > 0) {
          trains[trains.length - 1].moving = !trains[trains.length - 1].moving;
          btnStart.textContent = trains[trains.length - 1].moving ? '⏸' : '▶';
        }
        if (key === '+' || key === '=') trainSpeed = Math.min(3, trainSpeed + 0.5);
        if (key === '-') trainSpeed = Math.max(0.1, trainSpeed - 0.5);
      });

      // Add starter platform
      for (let x = -3; x <= 3; x++) {
        addBlock(x, -1, 0);
      }

      // Animation loop
      G.loop(dt => {
        updateTrains(dt);
        renderer.render(scene, camera);
      });

      say('Build blocks & rails, create trains!');
    }).catch(e => {
      if (dead) return;
      say(G.t('3D not available on this device'));
    });
  }
});
