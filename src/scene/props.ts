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
    roughness: 0.92,
    metalness: 0.12,
    envMapIntensity: 0.2,
    color: 0xb0b0b0,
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

  const spatula = new THREE.Group()
  const blade = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.025, 1.1, 1, 1, 1), steel)
  blade.castShadow = true
  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.04, 0.2), steel)
  neck.position.set(1.1, 0.14, 0)
  neck.rotation.z = 0.22
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 1.5, 20), dark)
  grip.rotation.z = Math.PI / 2 - 0.22
  grip.position.set(2.0, 0.34, 0)
  grip.castShadow = true
  spatula.add(blade, neck, grip)
  spatula.position.set(1.4, 0.02, -2.5)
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
