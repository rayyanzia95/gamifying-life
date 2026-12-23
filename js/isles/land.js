// What stands on each branch's island in the new looks (Lanterns and Tiles): two terrains of their own (oasis, farm; the
// other five come from js/study-world/shapes.js) and the city's own buildings, repainted and set on the island's square.
// Fetched with three.js once the page is up (js/isles/app.js), after shapes.js and js/city/buildings/*.
// IslesLand.plans(levels) returns what IslandWorld.show() needs; IslesLand.lamps(world) makes the masjid's five lamps.

const ISLE_LAND = {
  deen: { terrain: "oasis", seed: 12, paint: { main: "#2f9484", accent: "#58b8a4", dark: "#1f6a62", light: "#eef5ea", glow: "#ffe3a0" } },
  health: { terrain: "meadow", seed: 27, paint: { main: "#d8644a", accent: "#ee9273", dark: "#8c3a30", light: "#fbeee6", glow: "#ffcf9a" } },
  academics: { terrain: "glacier", seed: 40, paint: { main: "#4a6fc0", accent: "#7da4e4", dark: "#2d4684", light: "#eceffa", glow: "#bfe0ff" } },
  money: { terrain: "harbour", seed: 9, paint: { main: "#d39a34", accent: "#efc062", dark: "#8d6420", light: "#fdf5df", glow: "#ffe08a" } },
  people: { terrain: "garden", seed: 15, paint: { main: "#c9607f", accent: "#efa0b5", dark: "#84374f", light: "#fdeef1", glow: "#ffd0c0" } },
  chores: { terrain: "farm", seed: 33, paint: { main: "#a5653a", accent: "#d19a62", dark: "#694026", light: "#f8ead4", glow: "#ffd08a" } },
  personal: { terrain: "moor", seed: 21, paint: { main: "#7b5bb5", accent: "#a98be0", dark: "#4b3580", light: "#f1ebfb", glow: "#d9c2ff" } },
};

const IslesLand = (() => {
  const { TERRAIN, LANDMARK, linear, Paint } = StudyShapes;

  function cypress(solid, x, y, z, size) {
    solid.post("#6b4a3a", x, y, z, 0.03 * size, 0.04 * size, 0.12 * size, 5);
    solid.put(new THREE.IcosahedronGeometry(1, 1), "#3d7a5c", [x, y + 0.5 * size, z], [0.13 * size, 0.42 * size, 0.13 * size]);
  }

  function domeHouse(solid, lit, x, y, z, turn, size) {
    solid.box("#f2e8d2", x, y, z, 0.46 * size, 0.32 * size, 0.42 * size, turn);
    solid.put(new THREE.SphereGeometry(0.2, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2), "#4aa595", [x, y + 0.32 * size, z], size);
    lit.box("#ffd98c", x + Math.sin(turn) * 0.215 * size, y + 0.06 * size, z + Math.cos(turn) * 0.215 * size, 0.1 * size, 0.15 * size, 0.02, turn);
  }

  TERRAIN.oasis = {
    top: ["#8db879", "#a3c583", "#7bab78"], edge: "#5b8a62", square: "#e6dbc0", vine: "#79ad74", water: ["#35b3b0", "#dcfff6"], glow: "#ffe0a0",
    decor(solid, lit, y, random, kind) {
      if (kind < 0.4) { for (let i = 0; i < 3; i++) { const a = i * 2.1 + random(); cypress(solid, Math.cos(a) * 0.42, y, Math.sin(a) * 0.42, 0.9 + random() * 0.5); } return undefined; }
      if (kind < 0.62) { domeHouse(solid, lit, -0.18, y, 0.05, random() * 3, 1); return domeHouse(solid, lit, 0.4, y, -0.28, random() * 3, 0.72); }
      if (kind < 0.82) { // a palm over a small pool
        for (let i = 0; i < 5; i++) solid.post("#a8743f", -0.2 + i * i * 0.012, y + i * 0.14, 0, 0.04, 0.055, 0.16, 6);
        for (let i = 0; i < 7; i++) solid.put(new THREE.ConeGeometry(0.08, 0.5, 4), i % 2 ? "#4f9a62" : "#6fb668", [Math.cos(i * 0.9) * 0.2, y + 0.7, Math.sin(i * 0.9) * 0.2], [1, 1, 0.35], [Math.sin(i * 0.9) * 1.9, 0, -Math.cos(i * 0.9) * 1.9]);
        solid.post("#e2d6ba", 0.36, y, 0.3, 0.27, 0.29, 0.05, 9);
        return solid.post("#4fc0bd", 0.36, y + 0.03, 0.3, 0.21, 0.21, 0.04, 9);
      }
      solid.ball("#5f9d68", -0.3, y + 0.08, 0.2, 0.2, 0.8);
      return solid.ball("#77b06f", 0.25, y + 0.06, -0.25, 0.24, 0.7);
    },
  };

  TERRAIN.farm = {
    top: ["#b9b75e", "#c9c26c", "#a3ac5a"], edge: "#7f8545", vine: "#a5b85e", water: ["#4aa6cf", "#e0f7ff"], glow: "#ffd58c",
    decor(solid, lit, y, random, kind) {
      if (kind < 0.55) { // ploughed rows, turned a little each time
        const crop = ["#e2c65a", "#7fae4e", "#d08a4a"][Math.floor(random() * 3)];
        for (let i = -2; i < 3; i++) { solid.box("#8a6a42", i * 0.24, y, 0, 0.17, 0.04, 1.1); for (let j = -2; j < 3; j++) solid.box(crop, i * 0.24, y + 0.03, j * 0.21, 0.12, 0.1 + random() * 0.1, 0.13); }
        return undefined;
      }
      if (kind < 0.72) { solid.put(new THREE.CylinderGeometry(0.17, 0.17, 0.26, 10), "#e6c46a", [-0.2, y + 0.17, 0.1], 1, [Math.PI / 2, 0, 0.6]); return solid.put(new THREE.CylinderGeometry(0.15, 0.15, 0.24, 10), "#d9b45c", [0.32, y + 0.15, -0.2], 1, [Math.PI / 2, 0, -0.5]); }
      solid.post("#7a5238", 0, y, 0, 0.05, 0.08, 0.36, 5);
      solid.ball("#6f9c4c", 0, y + 0.55, 0, 0.32, 1);
      return ["#d8553f", "#e0683f", "#d8553f"].forEach((c, i) => solid.ball(c, Math.cos(i * 2.1) * 0.27, y + 0.5 + i * 0.07, Math.sin(i * 2.1) * 0.27, 0.05));
    },
  };

  // A city building, painted into the same one mesh as the land, sized to stand on the island's square.
  function building(id, tier) {
    const { paint } = ISLE_LAND[id], model = CityBuildings[id](tier, paint);
    model.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(model), wide = box.getSize(new THREE.Vector3()), middle = box.getCenter(new THREE.Vector3());
    const size = Math.min(4.4 / Math.max(wide.x, wide.z), 5.2 / wide.y);
    const fit = new THREE.Matrix4().makeScale(size, size, size).multiply(new THREE.Matrix4().makeTranslation(-middle.x, -box.min.y, -middle.z));
    return (solid, lit) => {
      model.traverse(part => {
        if (!part.isMesh || (part.material.transparent && part.material.opacity < 0.3)) return;
        const glows = (part.material.emissiveIntensity ?? 0) >= 0.5 && part.material.emissive.getHex() !== 0, paint = glows ? lit : solid;
        const color = linear(part.material.color.getStyle()), place = fit.clone().multiply(part.matrixWorld);
        const corners = (part.geometry.index ? part.geometry.toNonIndexed() : part.geometry).attributes.position, corner = new THREE.Vector3();
        for (let i = 0; i < corners.count; i++) {
          corner.fromBufferAttribute(corners, i).applyMatrix4(place);
          paint.positions.push(corner.x, corner.y, corner.z);
          paint.colors.push(color.r, color.g, color.b);
        }
      });
      return wide.y * size;
    };
  }

  const ISLE_TILES = { first: 16, perLevel: 4, most: 60 }; // every quarter of a level is a new tile, until an island is full

  // levels: { deen: { level, into, cost }, ... } from Isles.levels().
  function plans(levels) {
    return BRANCHES.map(({ id, name }) => {
      const { level, into, cost } = levels[id], tier = cityTier(level), land = ISLE_LAND[id];
      if (land.drawnTier !== tier) { LANDMARK[land.terrain] = building(id, tier); land.drawnTier = tier; }
      return { id, name, level, tier, terrain: land.terrain, seed: land.seed, tiles: isleTiles(level, into / cost) };
    });
  }
  const isleTiles = (level, share) => Math.min(ISLE_TILES.most, ISLE_TILES.first + ISLE_TILES.perLevel * (level - 1) + Math.floor(ISLE_TILES.perLevel * share));

  // Five lamps in front of the masjid, one per prayer. light(i, on) lights or puts one out.
  function lamps(world) {
    const { MATERIAL } = StudyShapes, lamps = [];
    for (let i = 0; i < 5; i++) {
      const turn = (i - 2) * 0.36, group = new THREE.Group(), solid = new Paint(), flame = new Paint();
      solid.post("#6d6252", 0, 0, 0, 0.09, 0.12, 0.08, 6).post("#6d6252", 0, 0.08, 0, 0.028, 0.035, 0.5, 6).post("#4b4438", 0, 0.58, 0, 0.12, 0.1, 0.04, 6).cone("#4b4438", 0, 0.86, 0, 0.15, 0.13, 6).post("#a89f8a", 0, 0.62, 0, 0.085, 0.085, 0.24, 6);
      flame.post("#ffdf91", 0, 0.62, 0, 0.105, 0.105, 0.24, 6);
      const light = new THREE.Group();
      light.add(flame.mesh(MATERIAL.lit, false));
      const halo = world.glow("#ffc766", 1.7, 0.6);
      halo.position.y = 0.74;
      light.add(halo);
      group.add(solid.mesh(MATERIAL.solid), light);
      group.position.set(Math.sin(turn) * 2.52, 0.5, Math.cos(turn) * 2.52);
      world.add("deen", group);
      lamps.push(light);
    }
    return (i, on) => { lamps[i].visible = on; world.wake(); };
  }

  return { plans, lamps };
})();
