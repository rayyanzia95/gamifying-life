// What the study world is made of: a painter that packs many small shapes into one mesh, the five terrains with their
// props, and the landmark each island grows. Everything is built from code (boxes, cones, balls); there are no model files.
// Loaded after three.js by js/study-world.js, before scene.js. Exposes StudyShapes.

const StudyShapes = (() => {
  // three.js does its light sums on linear colours; the hex values here are ordinary screen colours.
  const linear = hex => new THREE.Color(hex).convertSRGBToLinear();
  const at = (x, y, z) => new THREE.Vector3(x, y, z);

  const BOX = new THREE.BoxGeometry(1, 1, 1);
  const BALL = new THREE.IcosahedronGeometry(1, 1);
  const ROCK = new THREE.DodecahedronGeometry(1, 0);

  const MATERIAL = {
    solid: new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.88 }),
    dim: new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.9, color: 0x4a4560 }), // older tiles in "Last 7 days"
    lit: new THREE.MeshBasicMaterial({ vertexColors: true }), // windows and lamps: always bright, whatever the light
    under: new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1, side: THREE.DoubleSide }),
    ring: new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, opacity: 0.75 }),
  };

  // Collects shapes as triangles with a colour at each corner, then makes them one mesh: a tile with ten props is one
  // thing to draw instead of ten.
  class Paint {
    constructor() {
      this.positions = [];
      this.colors = [];
    }

    get empty() { return this.positions.length === 0; }

    // geometry, colour, place, size (one number or three), turn (radians)
    put(geometry, color, [x, y, z], size = 1, [rx, ry, rz] = [0, 0, 0]) {
      const [sx, sy, sz] = Array.isArray(size) ? size : [size, size, size];
      const place = new THREE.Matrix4().compose(at(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), at(sx, sy, sz));
      const corners = (geometry.index ? geometry.toNonIndexed() : geometry).attributes.position;
      const paint = color.isColor ? color : linear(color), corner = new THREE.Vector3();
      for (let i = 0; i < corners.count; i++) {
        corner.fromBufferAttribute(corners, i).applyMatrix4(place);
        this.positions.push(corner.x, corner.y, corner.z);
        this.colors.push(paint.r, paint.g, paint.b);
      }
      return this;
    }

    // These three stand on y: it is their base, not their middle.
    box(color, x, y, z, width, height, depth, turn = 0) { return this.put(BOX, color, [x, y + height / 2, z], [width, height, depth], [0, turn, 0]); }
    post(color, x, y, z, top, bottom, height, sides = 8, turn = 0) { return this.put(new THREE.CylinderGeometry(top, bottom, height, sides), color, [x, y + height / 2, z], 1, [0, turn, 0]); }
    cone(color, x, y, z, radius, height, sides = 6, turn = 0) { return this.put(new THREE.ConeGeometry(radius, height, sides), color, [x, y + height / 2, z], 1, [0, turn, 0]); }
    ball(color, x, y, z, radius, squash = 1) { return this.put(BALL, color, [x, y, z], [radius, radius * squash, radius]); }

    triangle(a, b, c, ca, cb, cc) {
      this.positions.push(...a, ...b, ...c);
      for (const color of [ca, cb, cc]) this.colors.push(color.r, color.g, color.b);
    }

    mesh(material, shadows = true) {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.Float32BufferAttribute(this.positions, 3));
      geometry.setAttribute("color", new THREE.Float32BufferAttribute(this.colors, 3));
      const mesh = new THREE.Mesh(geometry, material);
      mesh.castShadow = mesh.receiveShadow = shadows;
      return mesh;
    }
  }

  // ---- Props. solid takes the shape; lit takes the parts that glow. ----

  function tree(solid, x, y, z, size, leaf) {
    solid.post("#7a5238", x, y, z, 0.035 * size, 0.055 * size, 0.3 * size, 5);
    solid.ball(leaf, x, y + 0.42 * size, z, 0.23 * size, 1.1);
    solid.ball(leaf, x + 0.1 * size, y + 0.6 * size, z + 0.04 * size, 0.15 * size);
  }

  function pine(solid, x, y, z, size) {
    solid.post("#6b4a3a", x, y, z, 0.04 * size, 0.05 * size, 0.16 * size, 5);
    for (let i = 0; i < 3; i++) solid.cone(i === 2 ? "#f7fcff" : "#5e93a8", x, y + (0.13 + i * 0.2) * size, z, (0.27 - i * 0.065) * size, 0.32 * size, 6, i);
  }

  function crystal(solid, x, y, z, size, color, tilt) {
    const lean = tilt * 0.8;
    solid.put(new THREE.CylinderGeometry(0.09, 0.13, 0.6, 6), color, [x, y + 0.28 * size, z], size, [tilt, 0, lean]);
    solid.put(new THREE.ConeGeometry(0.09, 0.2, 6), "#ffffff", [x - Math.sin(lean) * 0.39 * size, y + 0.67 * size, z + Math.sin(tilt) * 0.39 * size], size, [tilt, 0, lean]);
  }

  function house(solid, lit, x, y, z, turn, wall, roof, size = 1) {
    const cos = Math.cos(turn), sin = Math.sin(turn);
    solid.box(wall, x, y, z, 0.42 * size, 0.32 * size, 0.36 * size, turn);
    solid.put(new THREE.ConeGeometry(0.38, 0.3, 4), roof, [x, y + 0.47 * size, z], size, [0, turn + Math.PI / 4, 0]);
    lit.box("#ffd98c", x + sin * 0.185 * size, y + 0.1 * size, z + cos * 0.185 * size, 0.1 * size, 0.12 * size, 0.02, turn);
    lit.box("#ffd98c", x + cos * 0.215 * size, y + 0.1 * size, z - sin * 0.215 * size, 0.02, 0.1 * size, 0.1 * size, turn);
  }

  // Spread count things around a tile's middle.
  function around(count, random, near, far, place) {
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + random() * 1.1, distance = near + random() * (far - near);
      place(Math.cos(angle) * distance, Math.sin(angle) * distance, i);
    }
  }

  // ---- Terrains. top: three shades of ground; edge: the band under it; water: deep and foam; decor(solid, lit, y, random, kind). ----

  const TERRAIN = {
    meadow: {
      top: ["#4fae62", "#6cbf62", "#3f9f68"], edge: "#357f55", vine: "#5fae74", water: ["#3aa4e0", "#c8f1ff"], glow: "#6fd6a0",
      decor(solid, lit, y, random, kind) {
        if (kind < 0.42) return around(3 + Math.floor(random() * 2), random, 0.2, 0.65, (x, z, i) => tree(solid, x, y, z, 0.8 + random() * 0.6, ["#3f9560", "#56aa5f", "#2f8060"][i % 3]));
        if (kind < 0.66) {
          house(solid, lit, -0.2, y, 0.05, random() * 3, "#f4efe2", ["#e0725a", "#5877c9", "#d99a43"][Math.floor(random() * 3)]);
          house(solid, lit, 0.38, y, -0.3, random() * 3, "#e9e2d3", "#4a63a8", 0.75);
          return tree(solid, 0.3, y, 0.42, 0.8, "#3f9560");
        }
        if (kind < 0.8) { // a field in rows
          for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) solid.box(i % 2 ? "#e8d66c" : "#9bcf5c", i * 0.2, y, j * 0.2, 0.11, 0.08 + random() * 0.08, 0.15);
          return undefined;
        }
        solid.put(ROCK, "#c9c3d6", [0.2, y + 0.1, 0.1], [0.24, 0.2, 0.22], [0, random() * 3, 0]);
        return tree(solid, -0.3, y, -0.2, 1, "#56aa5f");
      },
    },
    glacier: {
      top: ["#d3e8fa", "#b9d8f3", "#e6f3fd"], edge: "#86b4de", vine: "#dff3ff", water: ["#4fb0ee", "#f2fbff"], glow: "#8fc4ff",
      decor(solid, lit, y, random, kind) {
        if (kind < 0.4) return around(3 + Math.floor(random() * 2), random, 0.2, 0.65, (x, z) => pine(solid, x, y, z, 0.85 + random() * 0.7));
        if (kind < 0.7) return around(4, random, 0.12, 0.47, (x, z, i) => crystal(solid, x, y - 0.05, z, 0.7 + random() * 0.9, ["#7dc4f7", "#a3dbff", "#6aa5ee"][i % 3], (random() - 0.5) * 0.7));
        if (kind < 0.82) { // an igloo with a light on
          solid.ball("#f6fbff", 0, y, 0, 0.4, 0.85);
          solid.box("#cfe6f8", 0.34, y, 0, 0.24, 0.24, 0.26);
          return lit.box("#ffdf9a", 0.465, y + 0.02, 0, 0.01, 0.15, 0.13);
        }
        solid.put(ROCK, "#9fb4cf", [0, y + 0.14, 0], [0.34, 0.3, 0.3], [0, random() * 3, 0]);
        return solid.put(ROCK, "#ffffff", [0, y + 0.31, 0], [0.25, 0.14, 0.22], [0, random() * 3, 0]);
      },
    },
    harbour: {
      top: ["#e8b562", "#dba24e", "#f0c67d"], edge: "#b97c3c", vine: "#a9b765", water: ["#1fb6b4", "#d3fff4"], glow: "#ffbe70",
      decor(solid, lit, y, random, kind) {
        if (kind < 0.34) return stall(solid, y, ["#e2604d", "#3f9fae", "#6a6fd0"][Math.floor(random() * 3)]);
        if (kind < 0.64) return palm(solid, y);
        if (kind < 0.8) {
          house(solid, lit, 0, y, 0, random() * 3, "#fff1d8", "#c96d45", 1.15);
          return solid.post("#c98a50", 0.45, y, 0.3, 0.05, 0.1, 0.2, 7);
        }
        solid.ball("#f0c47c", -0.1, y - 0.1, 0.1, 0.5, 0.55); // dunes and a cactus
        solid.ball("#e6b468", 0.36, y - 0.08, -0.2, 0.34, 0.55);
        solid.post("#6fa25c", 0.1, y + 0.1, 0.3, 0.06, 0.07, 0.42, 7);
        return solid.post("#6fa25c", 0.22, y + 0.26, 0.3, 0.04, 0.04, 0.2, 6);
      },
    },
    moor: {
      top: ["#7657bd", "#6648a9", "#8a6acd"], edge: "#48338a", vine: "#d9b0ff", vineGlows: true, water: ["#8a5cf0", "#f3dcff"], glow: "#c3a2ff",
      decor(solid, lit, y, random, kind) {
        if (kind < 0.34) { // craters
          solid.put(new THREE.TorusGeometry(0.36, 0.1, 5, 11), "#a78fe0", [0, y, 0], [1, 1, 0.8], [Math.PI / 2, 0, 0]);
          solid.post("#4d3a8c", 0, y, 0, 0.33, 0.33, 0.02, 11);
          return solid.put(new THREE.TorusGeometry(0.14, 0.05, 5, 9), "#a78fe0", [0.55, y, 0.4], [1, 1, 0.8], [Math.PI / 2, 0, 0]);
        }
        if (kind < 0.68) { // glowing mushrooms
          return around(4, random, 0.15, 0.5, (x, z, i) => {
            const size = 0.7 + random() * 0.8;
            solid.post("#e9dcff", x, y, z, 0.03 * size, 0.045 * size, 0.28 * size, 6);
            lit.put(new THREE.SphereGeometry(0.15, 8, 4, 0, 6.3, 0, 1.5), ["#7ff0e2", "#ff9fe4", "#b8a4ff"][i % 3], [x, y + 0.25 * size, z], size);
          });
        }
        return around(4, random, 0.1, 0.45, (x, z, i) => solid.put(new THREE.ConeGeometry(0.15, 0.8, 5), i % 2 ? "#5f479f" : "#6f57b3",
          [x, y + 0.2 + random() * 0.15, z], [0.8 + random() * 0.6, 0.7 + random() * 0.8, 0.8], [(random() - 0.5) * 0.4, random() * 3, (random() - 0.5) * 0.4]));
      },
    },
    garden: {
      top: ["#86bd70", "#9cc97c", "#74ae69"], edge: "#568b57", vine: "#f3a8c4", water: ["#48b5cf", "#e2fbff"], glow: "#ffa9c6",
      decor(solid, lit, y, random, kind) {
        if (kind < 0.6) return around(2 + Math.floor(random() * 2), random, 0.15, 0.55, (x, z) => blossom(solid, x, y, z, 1.1 + random() * 0.5));
        solid.box("#d7d2c4", 0, y, 0, 0.1, 0.26, 0.1); // a stone lantern and a path
        lit.box("#ffd98c", 0, y + 0.26, 0, 0.13, 0.13, 0.13);
        solid.cone("#7a7389", 0, y + 0.39, 0, 0.16, 0.12, 4, Math.PI / 4);
        [-0.5, -0.17, 0.16, 0.5].forEach((x, i) => solid.post("#e4dfd2", x, y - 0.01, 0.38 + (i % 2) * 0.1, 0.13, 0.13, 0.03, 7));
        return solid.ball("#74a86b", -0.42, y + 0.06, -0.3, 0.2, 0.8);
      },
    },
  };

  function stall(solid, y, color) {
    for (const [x, z] of [[-0.26, -0.2], [0.26, -0.2], [-0.26, 0.2], [0.26, 0.2]]) solid.post("#8b5e3a", x, y, z, 0.02, 0.02, 0.42, 5);
    for (let i = 0; i < 5; i++) solid.box(i % 2 ? "#fff6e6" : color, -0.26 + i * 0.13, y + 0.42 + (2 - Math.abs(i - 2)) * 0.025, 0, 0.13, 0.05, 0.54); // a striped roof
    solid.box("#a87445", 0, y, 0.08, 0.46, 0.17, 0.22);
    ["#e98b3a", "#d6493f", "#8bb84c"].forEach((fruit, i) => solid.ball(fruit, -0.14 + i * 0.14, y + 0.21, 0.08, 0.055));
  }

  function palm(solid, y) {
    for (let i = 0; i < 5; i++) solid.post("#a8743f", -0.1 + i * i * 0.012, y + i * 0.14, 0, 0.04, 0.055, 0.16, 6);
    for (let i = 0; i < 7; i++) {
      const angle = i * 0.9;
      solid.put(new THREE.ConeGeometry(0.08, 0.5, 4), i % 2 ? "#5fa05a" : "#79b862",
        [0.1 + Math.cos(angle) * 0.2, y + 0.7, Math.sin(angle) * 0.2], [1, 1, 0.35], [Math.sin(angle) * 1.9, 0, -Math.cos(angle) * 1.9]);
    }
    solid.box("#a87445", 0.35, y, 0.35, 0.2, 0.2, 0.2, 0.5);
  }

  function blossom(solid, x, y, z, size) {
    solid.post("#6b4338", x, y, z, 0.035 * size, 0.06 * size, 0.36 * size, 5);
    [[0, 0.5, 0, 0.24], [0.17, 0.43, 0.06, 0.17], [-0.15, 0.46, -0.08, 0.18], [0.02, 0.66, -0.04, 0.15]]
      .forEach(([a, b, c, d], i) => solid.ball(i % 2 ? "#ffc3d8" : "#f79fbf", x + a * size, y + b * size, z + c * size, d * size));
  }

  // ---- Landmarks: one per terrain, on the island's first tile, bigger at each stage (1 to 3). ----
  // Each adds its shapes, puts any moving part in group (userData.spinY / spinZ is its speed) and returns its height.

  const beamGeometry = new THREE.ConeGeometry(0.62, 4.6, 16, 1, true).rotateZ(Math.PI / 2).translate(2.3, 0, 0);
  const beamMaterial = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { strength: { value: 1 } },
    vertexShader: "varying float along; void main() { along = position.x / 4.6; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: "uniform float strength; varying float along; void main() { gl_FragColor = vec4(1.0, 0.88, 0.6, 0.22 * strength * pow(1.0 - along, 1.6)); }",
  });

  const LANDMARK = {
    // A tower of machines with working lights.
    meadow(solid, lit, group, stage) {
      const floors = 2 + stage * 2, top = 0.14 + floors * 0.4;
      solid.post("#d8d3ea", 0, 0, 0, 0.66, 0.74, 0.14, 8);
      for (let i = 0; i < floors; i++) {
        const width = 0.92 - i * 0.055, y = 0.14 + i * 0.4;
        solid.box(i % 2 ? "#35406f" : "#46538a", 0, y, 0, width, 0.32, width);
        lit.box(i % 2 ? "#79f2c0" : "#8fd0ff", 0, y + 0.33, 0, width * 0.93, 0.06, width * 0.93);
        for (let j = 0; j < 3; j++) lit.box(["#ffd98c", "#79f2c0", "#ff9d8a"][(i + j) % 3], -0.2 + j * 0.2, y + 0.13, width / 2, 0.08, 0.06, 0.02);
      }
      solid.post("#e6e2f5", 0, top, 0, 0.02, 0.05, 0.7, 5);
      lit.ball("#ff9d8a", 0, top + 0.74, 0, 0.08);
      return top + 0.8;
    },
    // Ice spires, then an atom turning over them.
    glacier(solid, lit, group, stage) {
      const size = 0.75 + stage * 0.35;
      [[0, 0, 1.5, 0.3, 0], [0.38, 0.1, 0.8, 0.17, 0.22], [-0.34, 0.18, 0.95, 0.19, -0.2], [0.05, -0.4, 0.7, 0.16, 0.1]].slice(0, 2 + stage).forEach(([x, z, height, width, lean], i) => {
        solid.put(new THREE.CylinderGeometry(width * 0.8, width, height, 6), i ? "#86c6f5" : "#b7e2ff", [x * size, height * size / 2, z * size], size, [0, i, -lean]);
        const reach = height / 2 + width * 0.9;
        solid.put(new THREE.ConeGeometry(width * 0.8, width * 1.8, 6), "#f4fbff", [(x + Math.sin(lean) * reach) * size, (height / 2 + Math.cos(lean) * reach) * size, z * size], size, [0, i, -lean]);
      });
      if (stage < 2) return 2.2 * size;
      const y = 2.6 * size;
      lit.ball("#fff3c8", 0, y, 0, 0.15 * size);
      for (let i = 0; i < stage; i++) {
        const orbit = new THREE.Group(), track = new Paint();
        track.put(new THREE.TorusGeometry(0.62 * size, 0.018, 5, 40), "#9fe3ff", [0, 0, 0]);
        track.ball("#ffffff", 0.62 * size, 0, 0, 0.07 * size);
        const ring = track.mesh(MATERIAL.lit, false);
        ring.userData.spinZ = 1.1 + i * 0.35;
        orbit.add(ring);
        orbit.position.y = y;
        orbit.rotation.set(1.15, i * 1.05, 0, "YXZ");
        group.add(orbit);
      }
      return y + 0.8 * size;
    },
    // A lighthouse, then its turning beam.
    harbour(solid, lit, group, stage) {
      const bands = 2 + stage, top = 0.3 + bands * 0.44;
      solid.put(ROCK, "#b98a5c", [0, 0.08, 0], [0.8, 0.3, 0.75]);
      for (let i = 0; i < bands; i++) solid.post(i % 2 ? "#e2604d" : "#fff4e2", 0, 0.3 + i * 0.44, 0, 0.34 - (i + 1) * 0.028, 0.34 - i * 0.028, 0.44, 12);
      solid.post("#4b4f73", 0, top, 0, 0.34, 0.3, 0.07, 12);
      lit.post("#ffe9a8", 0, top + 0.07, 0, 0.17, 0.17, 0.26, 10);
      solid.cone("#e2604d", 0, top + 0.33, 0, 0.28, 0.26, 12);
      house(solid, lit, 0.62, 0.06, 0.3, 0.4, "#fff1d8", "#c96d45", 0.9);
      if (stage > 1) {
        const lamp = new THREE.Group();
        for (const turn of [0, Math.PI]) {
          const beam = new THREE.Mesh(beamGeometry, beamMaterial);
          beam.rotation.y = turn;
          lamp.add(beam);
        }
        lamp.position.y = top + 0.2;
        lamp.userData.spinY = 0.5;
        group.add(lamp);
      }
      return top + 0.7;
    },
    // An observatory, then the ringed planet it is looking at.
    moor(solid, lit, group, stage) {
      const size = 0.8 + stage * 0.22;
      solid.post("#e3dcf6", 0, 0, 0, 0.56 * size, 0.64 * size, 0.62 * size, 14);
      solid.post("#c0a7f0", 0, 0.6 * size, 0, 0.6 * size, 0.6 * size, 0.07 * size, 14);
      solid.put(new THREE.SphereGeometry(0.56 * size, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2), "#f6f1ff", [0, 0.66 * size, 0]);
      solid.put(new THREE.CylinderGeometry(0.1 * size, 0.13 * size, 0.95 * size, 10), "#4a3c86", [0.2 * size, 1.16 * size, 0.2 * size], 1, [0.7, 0.78, 0]);
      for (let i = 0; i < 6; i++) lit.box("#ffd98c", Math.sin(i * 1.05) * 0.6 * size, 0.22 * size, Math.cos(i * 1.05) * 0.6 * size, 0.1 * size, 0.18 * size, 0.05, i * 1.05);
      if (stage < 2) return 1.6 * size;
      const y = 2.5 * size, planet = new THREE.Group(), body = new Paint(), rings = new Paint();
      body.ball("#ffb98f", 0, 0, 0, 0.34 * size);
      body.ball("#ffd2a6", 0, 0.07 * size, 0, 0.32 * size, 0.78);
      rings.put(new THREE.RingGeometry(0.46 * size, 0.68 * size, 40), "#ffe2b8", [0, 0, 0], 1, [Math.PI / 2, 0, 0]);
      planet.add(body.mesh(MATERIAL.solid, false), rings.mesh(MATERIAL.ring, false));
      planet.position.y = y;
      planet.rotation.z = 0.4;
      planet.userData.spinY = 0.3;
      group.add(planet);
      return y + 0.5;
    },
    // A quiet library that gains a floor each time.
    garden(solid, lit, group, stage) {
      let y = 0.12;
      solid.post("#e4dfd2", 0, 0, 0, 0.74, 0.8, 0.12, 8);
      for (let i = 0; i <= stage; i++) {
        const width = 0.86 - i * 0.16;
        for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) solid.box("#b5483f", a * width * 0.42, y, b * width * 0.42, 0.07, 0.4, 0.07);
        solid.box("#fff3df", 0, y, 0, width * 0.66, 0.4, width * 0.66);
        for (let side = 0; side < 4; side++) lit.box("#ffd98c", Math.sin(side * Math.PI / 2) * width * 0.335, y + 0.1, Math.cos(side * Math.PI / 2) * width * 0.335, 0.15, 0.2, 0.015, side * Math.PI / 2);
        solid.put(new THREE.CylinderGeometry(width * 0.34, width * 0.82, 0.24, 4), "#4d5a86", [0, y + 0.5, 0], 1, [0, Math.PI / 4, 0]);
        y += 0.6;
      }
      lit.ball("#ffe9a8", 0, y + 0.1, 0, 0.07);
      return y + 0.3;
    },
  };

  return { linear, at, ROCK, MATERIAL, Paint, TERRAIN, LANDMARK, beamMaterial };
})();
