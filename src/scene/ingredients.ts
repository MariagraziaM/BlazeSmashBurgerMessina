import * as THREE from 'three'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { clamp01, fbm3, mulberry32, smoothstep } from './noise'
import { makeBaconTexture, makeBunTextures, makePattyBump, makePorkTexture } from './textures'

export type Quality = 'high' | 'medium'

export interface Layer {
  key: string
  label: string
  role: string
  object: THREE.Object3D
  /** Quota del layer nella pila assemblata (y locale del suo piano di appoggio) */
  base: number
  /** Punto di aggancio dell'etichetta, in coordinate locali del layer */
  anchor: THREE.Vector3
}

const TAU = Math.PI * 2

/** Disco irregolare e bombato: base per salse. */
function blobGeometry(radius: number, height: number, wobble: number, seed: number, segments = 72, rings = 12): THREE.BufferGeometry {
  const pos: number[] = []
  const idx: number[] = []
  const uv: number[] = []
  pos.push(0, height, 0)
  uv.push(0.5, 0.5)
  for (let r = 1; r <= rings; r++) {
    const rho = r / rings
    for (let s = 0; s < segments; s++) {
      const a = (s / segments) * TAU
      const edge = 1 + wobble * (fbm3(Math.cos(a) * 1.6, Math.sin(a) * 1.6, seed, 3, seed) - 0.5) * 2
      const R = radius * edge * rho
      const y = height * Math.pow(Math.max(0, 1 - rho * rho), 0.55) + 0.004 * fbm3(R * 8 * Math.cos(a), R * 8 * Math.sin(a), seed, 2, seed)
      pos.push(Math.cos(a) * R, y, Math.sin(a) * R)
      uv.push(0.5 + 0.5 * rho * Math.cos(a), 0.5 + 0.5 * rho * Math.sin(a))
    }
  }
  for (let s = 0; s < segments; s++) idx.push(0, 1 + ((s + 1) % segments), 1 + s)
  for (let r = 0; r < rings - 1; r++) {
    for (let s = 0; s < segments; s++) {
      const a = 1 + r * segments + s
      const b = 1 + r * segments + ((s + 1) % segments)
      const c = 1 + (r + 1) * segments + s
      const d = 1 + (r + 1) * segments + ((s + 1) % segments)
      idx.push(a, b, c, b, d, c)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

function sauce(color: number, radius: number, height: number, seed: number, opts: { rough: number; emissive?: number; wobble?: number }): THREE.Mesh {
  const mat = new THREE.MeshPhysicalMaterial({
    color,
    roughness: opts.rough,
    clearcoat: 1,
    clearcoatRoughness: 0.12,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: 0.6,
    side: THREE.DoubleSide,
  })
  const m = new THREE.Mesh(blobGeometry(radius, height, opts.wobble ?? 0.12, seed), mat)
  m.castShadow = true
  return m
}

/* ------------------------------------------------------------------ pane */

function buildBun(top: boolean, quality: Quality, seeds: THREE.BufferGeometry[]): THREE.Group {
  const g = new THREE.Group()
  const tex = makeBunTextures(quality === 'high' ? 256 : 128)
  const pts: THREE.Vector2[] = []
  if (top) {
    pts.push(new THREE.Vector2(0, 0.02), new THREE.Vector2(0.96, 0.02), new THREE.Vector2(1.08, 0.07), new THREE.Vector2(1.14, 0.16))
    const n = 22
    for (let i = 1; i <= n; i++) {
      const th = (i / n) * (Math.PI / 2)
      pts.push(new THREE.Vector2(1.14 * Math.cos(th) * (1 - 0.02 * i / n), 0.16 + 0.6 * Math.sin(th)))
    }
    pts[pts.length - 1].x = 0
  } else {
    pts.push(
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.9, 0),
      new THREE.Vector2(1.04, 0.04),
      new THREE.Vector2(1.1, 0.14),
      new THREE.Vector2(1.07, 0.26),
      new THREE.Vector2(0.96, 0.31),
      new THREE.Vector2(0.5, 0.325),
      new THREE.Vector2(0, 0.325),
    )
  }
  const geo = new THREE.LatheGeometry(pts, quality === 'high' ? 96 : 56)
  // Leggera imperfezione organica
  const p = geo.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i)
    const y = p.getY(i)
    const z = p.getZ(i)
    const n = fbm3(x * 1.7, y * 1.7, z * 1.7, 3, 4) - 0.5
    p.setXYZ(i, x * (1 + n * 0.05), y + n * 0.025, z * (1 + n * 0.05))
  }
  geo.computeVertexNormals()
  const mat = new THREE.MeshPhysicalMaterial({
    map: tex.map,
    bumpMap: tex.bump,
    bumpScale: 1.2,
    roughness: 0.52,
    clearcoat: top ? 0.35 : 0.1,
    clearcoatRoughness: 0.5,
    sheen: 0.4,
    sheenColor: new THREE.Color(0xffd9a0),
  })
  const mesh = new THREE.Mesh(geo, mat)
  mesh.castShadow = true
  mesh.receiveShadow = true
  g.add(mesh)

  if (top) {
    const count = quality === 'high' ? 110 : 60
    const seed = new THREE.SphereGeometry(1, 8, 6)
    seed.scale(0.042, 0.017, 0.025)
    seeds.push(seed)
    const sm = new THREE.MeshStandardMaterial({ color: 0xe3cf9f, roughness: 0.7 })
    const inst = new THREE.InstancedMesh(seed, sm, count)
    const rnd = mulberry32(11)
    const m4 = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const up = new THREE.Vector3(0, 1, 0)
    for (let i = 0; i < count; i++) {
      const th = Math.acos(1 - rnd() * 0.88) // più densi verso il centro-alto
      const ph = rnd() * TAU
      const rr = 1.14
      const x = rr * Math.sin(th) * Math.cos(ph)
      const z = rr * Math.sin(th) * Math.sin(ph)
      const y = 0.16 + 0.6 * Math.cos(th)
      const nrm = new THREE.Vector3(x / (rr * rr), (y - 0.16) / (0.6 * 0.6), z / (rr * rr)).normalize()
      q.setFromUnitVectors(up, nrm)
      const spin = new THREE.Quaternion().setFromAxisAngle(up, rnd() * TAU)
      q.multiply(spin)
      const s = 0.8 + rnd() * 0.5
      m4.compose(new THREE.Vector3(x * 0.997, y + 0.004, z * 0.997), q, new THREE.Vector3(s, s, s))
      inst.setMatrixAt(i, m4)
    }
    inst.castShadow = true
    g.add(inst)
  }
  return g
}

/* ------------------------------------------------------------------ patty */

export interface Patty {
  object: THREE.Group
  mesh: THREE.Mesh
  material: THREE.MeshStandardMaterial
  height: number
  setCook(t: number): void
}

export function buildPatty(quality: Quality): Patty {
  const T = 0.17
  const prof: THREE.Vector2[] = [new THREE.Vector2(0, 0), new THREE.Vector2(0.97, 0), new THREE.Vector2(1.0, 0.02), new THREE.Vector2(1.02, 0.1), new THREE.Vector2(0.99, T)]
  const steps = quality === 'high' ? 22 : 14
  for (let i = 1; i <= steps; i++) prof.push(new THREE.Vector2(0.99 * (1 - i / steps), T))
  const segs = quality === 'high' ? 120 : 72
  const geo = new THREE.LatheGeometry(prof, segs)
  const p = geo.attributes.position
  const n = p.count
  const colors = new Float32Array(n * 3)
  const cooked = new Float32Array(n * 3)
  const raw = new Float32Array(n * 3)
  const ball = new Float32Array(n * 3)
  const crust = new THREE.Color(0x2a1208)
  const mid = new THREE.Color(0x7a3c1a)
  const hi = new THREE.Color(0xb0602a)
  const c = new THREE.Color()
  for (let i = 0; i < n; i++) {
    const x = p.getX(i)
    const y = p.getY(i)
    const z = p.getZ(i)
    const rad = Math.hypot(x, z)
    const ang = Math.atan2(z, x)
    // bordo frastagliato e "pizzo" di crosta
    const lace = (fbm3(Math.cos(ang) * 3.1, Math.sin(ang) * 3.1, 2.7, 4, 8) - 0.5) * 0.16
    const rr = rad > 0.01 ? 1 + lace * smoothstep(0.55, 1, rad) : 1
    const nx = x * rr
    const nz = z * rr
    const onTop = y > T - 0.001
    const bump = onTop ? (fbm3(nx * 6, nz * 6, 1.1, 4, 14) - 0.5) * 0.06 + (fbm3(nx * 17, nz * 17, 3.3, 2, 5) - 0.5) * 0.02 : 0
    p.setXYZ(i, nx, y + bump, nz)
    // colore: crosta scura ai bordi, rosolature irregolari
    const t = fbm3(nx * 4.2, nz * 4.2, 0.4, 4, 3)
    c.copy(mid).lerp(hi, smoothstep(0.45, 0.8, t))
    c.lerp(crust, smoothstep(0.55, 1.02, rad) * 0.85 + (1 - smoothstep(0.25, 0.5, t)) * 0.55)
    cooked[i * 3] = c.r
    cooked[i * 3 + 1] = c.g
    cooked[i * 3 + 2] = c.b
    // carne cruda: rosa-rosso con venature di grasso chiaro
    const marble = smoothstep(0.55, 0.8, fbm3(nx * 7, nz * 7, 5.5, 3, 31))
    c.setRGB(0.72, 0.2, 0.17).lerp(new THREE.Color(0.9, 0.58, 0.52), marble * 0.7)
    raw[i * 3] = c.r
    raw[i * 3 + 1] = c.g
    raw[i * 3 + 2] = c.b
    // morph target: pallina di carne (quasi sferica)
    const rho = Math.min(1, rad / 1.0)
    const dome = Math.sqrt(Math.max(0, 1 - rho * rho))
    const sphereY = y < T * 0.5 ? 0.3 - 0.3 * dome : 0.3 + 0.3 * dome
    ball[i * 3] = nx * 0.56
    ball[i * 3 + 1] = sphereY + (onTop ? 0.12 : 0) + (y > 0.02 && !onTop ? 0.0 : 0)
    ball[i * 3 + 2] = nz * 0.56
  }
  colors.set(cooked)
  const colorAttr = new THREE.BufferAttribute(colors, 3)
  geo.setAttribute('color', colorAttr)
  geo.morphAttributes.position = [new THREE.BufferAttribute(ball, 3)]
  geo.computeVertexNormals()
  const material = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.58,
    bumpMap: makePattyBump(quality === 'high' ? 256 : 128),
    bumpScale: 2.2,
    metalness: 0.04,
  })
  const mesh = new THREE.Mesh(geo, material)
  mesh.castShadow = true
  mesh.receiveShadow = true
  mesh.morphTargetInfluences = [0]
  const object = new THREE.Group()
  object.add(mesh)
  let lastCook = 1
  const setCook = (t: number) => {
    const k = Math.round(clamp01(t) * 50) / 50
    if (k === lastCook) return
    lastCook = k
    for (let i = 0; i < colors.length; i++) colors[i] = raw[i] + (cooked[i] - raw[i]) * k
    colorAttr.needsUpdate = true
  }
  return { object, mesh, material, height: T, setCook }
}

/* ------------------------------------------------------------------ cheddar */

export interface Cheddar {
  object: THREE.Group
  mesh: THREE.Mesh
}

export function buildCheddar(quality: Quality): Cheddar {
  const div = quality === 'high' ? 44 : 28
  const geo = new THREE.BoxGeometry(2.0, 0.05, 2.0, div, 1, div)
  const p = geo.attributes.position
  const melt = new Float32Array(p.count * 3)
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i)
    const y = p.getY(i)
    const z = p.getZ(i)
    const rad = Math.hypot(x, z)
    const dx = Math.max(Math.abs(x), Math.abs(z))
    const droop = Math.pow(Math.max(0, rad - 0.92), 1.5) * 0.55
    const ripple = (fbm3(x * 2.2, z * 2.2, 1.7, 3, 6) - 0.5) * 0.03
    p.setXYZ(i, x, y - droop + ripple, z)
    // fuso: colata morbida sui bordi, angoli che cadono
    const sag = Math.pow(Math.max(0, rad - 0.7), 1.3) * 0.62 + smoothstep(0.95, 1.0, dx / 1.0) * 0.12
    const wob = (fbm3(x * 3.1 + 5, z * 3.1, 8.2, 3, 19) - 0.5) * 0.09 * smoothstep(0.6, 1.2, rad)
    melt[i * 3] = x * (1 + 0.035 * smoothstep(0.7, 1.4, rad))
    melt[i * 3 + 1] = y - sag - droop * 0.4 + wob
    melt[i * 3 + 2] = z * (1 + 0.035 * smoothstep(0.7, 1.4, rad))
  }
  geo.morphAttributes.position = [new THREE.BufferAttribute(melt, 3)]
  geo.computeVertexNormals()
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0xe8820c,
    roughness: 0.32,
    clearcoat: 0.8,
    clearcoatRoughness: 0.22,
    emissive: 0x4a1f00,
    emissiveIntensity: 0.55,
    sheen: 0.5,
    sheenColor: new THREE.Color(0xffd27a),
  })
  const mesh = new THREE.Mesh(geo, mat)
  mesh.rotation.y = Math.PI / 4
  mesh.castShadow = true
  mesh.receiveShadow = true
  mesh.morphTargetInfluences = [0]
  const object = new THREE.Group()
  object.add(mesh)
  return { object, mesh }
}

/* ------------------------------------------------------------------ bacon */

function buildBacon(): THREE.Group {
  const g = new THREE.Group()
  const tex = makeBaconTexture(128)
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.42, metalness: 0.02 })
  const configs = [
    { rot: 0.22, z: -0.38, x: 0.02, ph: 0.4 },
    { rot: -0.1, z: 0.0, x: -0.05, ph: 2.1 },
    { rot: 0.38, z: 0.4, x: 0.04, ph: 4.0 },
  ]
  configs.forEach((cfg, k) => {
    const geo = new THREE.BoxGeometry(2.0, 0.035, 0.34, 64, 1, 4)
    const p = geo.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i)
      const y = p.getY(i)
      const z = p.getZ(i)
      const wave = Math.sin(x * 4.2 + cfg.ph) * 0.045 + Math.sin(x * 9 + cfg.ph * 2) * 0.012
      const side = Math.sin(x * 2.4 + cfg.ph * 1.3) * 0.07
      p.setXYZ(i, x, y + wave + Math.abs(z) * 0.12, z + side)
    }
    geo.computeVertexNormals()
    const m = new THREE.Mesh(geo, mat)
    m.rotation.y = cfg.rot
    m.position.set(cfg.x, 0.03 + k * 0.012, cfg.z)
    m.castShadow = true
    m.receiveShadow = true
    g.add(m)
  })
  return g
}

/* ------------------------------------------------------------------ pulled pork */

function buildPork(quality: Quality): THREE.Group {
  const g = new THREE.Group()
  const geo = mergeVertices(new THREE.IcosahedronGeometry(1, 3))
  const p = geo.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i)
    const y = p.getY(i)
    const z = p.getZ(i)
    const n = 0.75 + fbm3(x * 2, y * 2, z * 2, 3, 22) * 0.6
    p.setXYZ(i, x * n, y * n, z * n)
  }
  geo.computeVertexNormals()
  const mat = new THREE.MeshStandardMaterial({ map: makePorkTexture(128), roughness: 0.62, color: 0xffffff })
  const count = quality === 'high' ? 90 : 52
  const inst = new THREE.InstancedMesh(geo, mat, count)
  const rnd = mulberry32(31)
  const m4 = new THREE.Matrix4()
  const q = new THREE.Quaternion()
  const e = new THREE.Euler()
  const col = new THREE.Color()
  for (let i = 0; i < count; i++) {
    const a = rnd() * TAU
    const r = Math.sqrt(rnd()) * 0.78
    const hMound = 0.26 * (1 - (r / 0.82) ** 2)
    const y = 0.06 + hMound * (0.4 + rnd() * 0.7)
    e.set(rnd() * Math.PI, rnd() * Math.PI, rnd() * Math.PI)
    q.setFromEuler(e)
    const s = 0.07 + rnd() * 0.07
    const strand = rnd() < 0.45
    m4.compose(
      new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r),
      q,
      new THREE.Vector3(s * (strand ? 2.3 : 1.3), s * 0.7, s * (strand ? 0.7 : 1.1)),
    )
    inst.setMatrixAt(i, m4)
    col.setHSL(0.052 + rnd() * 0.025, 0.42, 0.2 + rnd() * 0.16)
    inst.setColorAt(i, col)
  }
  inst.castShadow = true
  inst.receiveShadow = true
  g.add(inst)
  return g
}

/* ------------------------------------------------------------------ pila */

export interface Burger {
  layers: Layer[]
  patty: Patty
  cheddar: Cheddar
  /** Risorse condivise da liberare */
  extraGeometries: THREE.BufferGeometry[]
}

/** Ricetta Blaze Smashed, dal basso: bun, salsa Blaze, carne, cheddar, bacon, pulled pork, salsa barbecue, bun. */
export function buildBurger(quality: Quality): Burger {
  const extra: THREE.BufferGeometry[] = []
  const patty = buildPatty(quality)
  const cheddar = buildCheddar(quality)

  const bunBottom = buildBun(false, quality, extra)
  const bunTop = buildBun(true, quality, extra)

  const blaze = sauce(0xa8230c, 0.88, 0.05, 3, { rough: 0.35, emissive: 0x200400 })
  const bbq = sauce(0x3a1a0c, 0.74, 0.11, 8, { rough: 0.2, wobble: 0.16 })
  // gocce di salsa che scendono dal bordo
  const drip = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.05, 0.1, 4, 10),
    new THREE.MeshPhysicalMaterial({ color: 0x3a1a0c, roughness: 0.2, clearcoat: 1 }),
  )
  drip.position.set(0.62, -0.04, 0.4)
  bbq.add(drip)

  const bacon = buildBacon()
  const pork = buildPork(quality)

  const bases = { bunBottom: 0, blaze: 0.325, patty: 0.37, cheddar: 0.52, bacon: 0.565, pork: 0.62, bbq: 0.9, bunTop: 0.98 }

  const layers: Layer[] = [
    { key: 'bun-bottom', label: 'Bun classic', role: 'Base', object: bunBottom, base: bases.bunBottom, anchor: new THREE.Vector3(1.05, 0.16, 0.2) },
    { key: 'blaze', label: 'Salsa Blaze', role: 'Firma', object: blaze, base: bases.blaze, anchor: new THREE.Vector3(0.8, 0.05, -0.3) },
    { key: 'patty', label: 'Angus Picanha', role: 'Carne', object: patty.object, base: bases.patty, anchor: new THREE.Vector3(0.98, 0.1, 0.1) },
    { key: 'cheddar', label: 'Cheddar', role: 'Formaggio', object: cheddar.object, base: bases.cheddar, anchor: new THREE.Vector3(0.9, 0.0, 0.9) },
    { key: 'bacon', label: 'Bacon', role: 'Croccante', object: bacon, base: bases.bacon, anchor: new THREE.Vector3(0.95, 0.05, 0.2) },
    { key: 'pork', label: 'Pulled pork', role: 'Cuore', object: pork, base: bases.pork, anchor: new THREE.Vector3(0.7, 0.14, 0.2) },
    { key: 'bbq', label: 'Salsa barbecue', role: 'Salsa', object: bbq, base: bases.bbq, anchor: new THREE.Vector3(0.68, 0.06, -0.2) },
    { key: 'bun-top', label: 'Bun classic', role: 'Cima', object: bunTop, base: bases.bunTop, anchor: new THREE.Vector3(0.9, 0.52, 0.4) },
  ]
  return { layers, patty, cheddar, extraGeometries: extra }
}

export { clamp01 }
