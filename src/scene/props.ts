import * as THREE from 'three'
import { fbm3, mulberry32 } from './noise'
import { makeSteelSprite, makeSteelTextures } from './textures'
import type { Quality } from './ingredients'

export function buildGriddle(quality: Quality): THREE.Group {
  const g = new THREE.Group()
  const tex = makeSteelTextures(quality === 'high' ? 256 : 128)
  const mat = new THREE.MeshStandardMaterial({
    map: tex.color,
    roughnessMap: tex.rough,
    roughness: 0.7,
    metalness: 0.45,
    envMapIntensity: 0.45,
    color: 0x8c9096,
  })
  const top = new THREE.Mesh(new THREE.BoxGeometry(22, 0.5, 14), mat)
  top.position.y = -0.25
  top.receiveShadow = true
  g.add(top)
  return g
}

export interface Tools {
  group: THREE.Group
  press: THREE.Group
  spatula: THREE.Group
}

export function buildTools(): Tools {
  const steel = new THREE.MeshStandardMaterial({ color: 0xb9bcc0, metalness: 1, roughness: 0.28 })
  const dark = new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.55, metalness: 0.1 })

  const press = new THREE.Group()
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.18, 0.09, 64), steel)
  disc.castShadow = true
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.035, 12, 64), steel)
  rim.rotation.x = Math.PI / 2
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.5, 20), steel)
  post.position.y = 0.3
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.5, 24), dark)
  handle.rotation.z = Math.PI / 2
  handle.position.set(0.55, 0.62, 0)
  handle.castShadow = true
  press.add(disc, rim, post, handle)

  const bar = (from: THREE.Vector3, to: THREE.Vector3, r: number, mat: THREE.Material) => {
    const len = from.distanceTo(to)
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 20), mat)
    m.position.copy(from).add(to).multiplyScalar(0.5)
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize())
    m.castShadow = true
    return m
  }
  const spatula = new THREE.Group()
  const blade = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.03, 1.1), steel)
  blade.position.y = 0.015
  blade.castShadow = true
  // collo e manico sono un'unica asta continua: nessun pezzo staccato
  const p0 = new THREE.Vector3(0.7, 0.03, 0)
  const p1 = new THREE.Vector3(1.55, 0.38, 0)
  const p2 = new THREE.Vector3(2.9, 0.72, 0)
  spatula.add(blade, bar(p0, p1, 0.035, steel), bar(p1, p2, 0.085, dark))
  spatula.position.set(1.4, 0, -2.5)
  spatula.rotation.y = 0.45

  const group = new THREE.Group()
  group.add(press, spatula)
  return { group, press, spatula }
}

export interface Steam {
  points: THREE.Points
  update(t: number, amount: number, scale: number): void
  dispose(): void
}

export function buildSteam(quality: Quality): Steam {
  const count = quality === 'high' ? 150 : 80
  const rnd = mulberry32(5)
  const pos = new Float32Array(count * 3)
  const age = new Float32Array(count)
  const size = new Float32Array(count)
  const seed = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    const a = rnd() * Math.PI * 2
    const r = Math.sqrt(rnd()) * 0.9
    seed[i * 3] = Math.cos(a) * r
    seed[i * 3 + 1] = rnd()
    seed[i * 3 + 2] = Math.sin(a) * r
    size[i] = 0.5 + rnd() * 0.6
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  geo.setAttribute('aAge', new THREE.BufferAttribute(age, 1))
  geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1))
  const sprite = makeSteelSprite()
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uMap: { value: sprite }, uOpacity: { value: 0 }, uScale: { value: 600 } },
    vertexShader: `
      attribute float aAge; attribute float aSize; uniform float uScale; varying float vAge;
      void main(){ vAge = aAge; vec4 mv = modelViewMatrix * vec4(position,1.0);
        gl_PointSize = aSize * (1.0 + aAge * 2.2) * uScale / -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `
      uniform sampler2D uMap; uniform float uOpacity; varying float vAge;
      void main(){ float a = texture2D(uMap, gl_PointCoord).a * smoothstep(0.0, 0.12, vAge) * (1.0 - vAge) * uOpacity;
        gl_FragColor = vec4(0.93, 0.91, 0.88, a); }`,
  })
  const points = new THREE.Points(geo, mat)
  points.frustumCulled = false
  points.visible = false
  return {
    points,
    update(t, amount, scale) {
      points.visible = amount > 0.01
      if (!points.visible) return
      mat.uniforms.uOpacity.value = amount * 0.55
      mat.uniforms.uScale.value = scale
      for (let i = 0; i < count; i++) {
        const life = (t * 0.22 + seed[i * 3 + 1]) % 1
        age[i] = life
        const drift = fbm3(seed[i * 3] * 2 + t * 0.25, life * 2, seed[i * 3 + 2] * 2, 2, 4) - 0.5
        pos[i * 3] = seed[i * 3] * (1 + life * 0.5) + drift * 0.9 * life
        pos[i * 3 + 1] = 0.25 + life * 2.6
        pos[i * 3 + 2] = seed[i * 3 + 2] * (1 + life * 0.5) + drift * 0.6 * life
      }
      geo.attributes.position.needsUpdate = true
      geo.attributes.aAge.needsUpdate = true
    },
    dispose() {
      geo.dispose()
      mat.dispose()
      sprite.dispose()
    },
  }
}
