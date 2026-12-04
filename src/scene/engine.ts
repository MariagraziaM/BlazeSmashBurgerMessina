import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { buildBurger, type Quality } from './ingredients'
import { emptyParams, sample, type Params } from './keyframes'
import { buildGriddle, buildSteam, buildTools } from './props'
import { clamp01 } from './noise'

export interface LabelPoint {
  x: number
  y: number
  visible: boolean
}

export interface EngineOptions {
  quality: Quality
  onReady?: () => void
  /** Chiamata solo quando le etichette sono visibili (o una volta quando spariscono) */
  onLabels?: (points: LabelPoint[] | null, opacity: number) => void
  onContextLost?: () => void
}

export interface CinematicEngine {
  setProgress(p: number): void
  setPointer(x: number, y: number): void
  setActive(active: boolean): void
  resize(): void
  dispose(): void
}

const STACK_GAP = 0.72
const DROP = 6.5
const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3)

export async function createCinematic(canvas: HTMLCanvasElement, opts: EngineOptions): Promise<CinematicEngine> {
  const high = opts.quality === 'high'
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: high, alpha: true, powerPreference: 'high-performance' })
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 0.95
  renderer.shadowMap.enabled = high
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.setClearColor(0x000000, 0)

  const scene = new THREE.Scene()
  scene.fog = new THREE.FogExp2(0x111111, 0.034)
  const pmrem = new THREE.PMREMGenerator(renderer)
  const envScene = new RoomEnvironment()
  const envRT = pmrem.fromScene(envScene, 0.04)
  scene.environment = envRT.texture
  scene.environmentIntensity = 0.42

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 80)

  // Luci: chiave calda, controluce arancio, riempimento tenue
  const key = new THREE.SpotLight(0xfff1de, 230, 40, 0.5, 0.85, 1.6)
  key.castShadow = high
  key.shadow.mapSize.set(1024, 1024)
  key.shadow.bias = -0.0004
  key.shadow.normalBias = 0.02
  key.shadow.camera.near = 2
  key.shadow.camera.far = 30
  const rim = new THREE.DirectionalLight(0xff6a1f, 1.3)
  const rim2 = new THREE.DirectionalLight(0xffb070, 0.9)
  const fill = new THREE.HemisphereLight(0x9a8f86, 0x1a1411, 0.55)
  scene.add(key, key.target, rim, rim2, fill)

  const griddle = buildGriddle(opts.quality)
  scene.add(griddle)

  const burger = buildBurger(opts.quality)
  const root = new THREE.Group()
  scene.add(root)
  burger.layers.forEach((l) => root.add(l.object))

  const tools = buildTools()
  scene.add(tools.group)
  const steam = buildSteam(opts.quality)
  scene.add(steam.points)

  const params = emptyParams()
  const pos = new THREE.Vector3()
  const look = new THREE.Vector3()
  const dir = new THREE.Vector3()
  const anchor = new THREE.Vector3()
  const labelPts: LabelPoint[] = burger.layers.map(() => ({ x: 0, y: 0, visible: false }))

  let target = 0
  let current = 0
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 }
  let width = 1
  let height = 1
  let dpr = Math.min(window.devicePixelRatio || 1, high ? 1.75 : 1.4)
  const maxDpr = dpr
  let running = false
  let raf = 0
  let last = 0
  let ema = 16
  let slow = 0
  let fast = 0
  let labelsShown = false
  let readyFired = false
  let disposed = false
  let elapsed = 0

  const applySize = () => {
    const r = canvas.getBoundingClientRect()
    width = Math.max(1, Math.round(r.width))
    height = Math.max(1, Math.round(r.height))
    renderer.setPixelRatio(dpr)
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
  }

  const layout = () => {
    const portrait = width / height < 0.9
    // La scena si sposta a destra su schermi larghi (testo a sinistra) e in alto su verticali (testo sotto)
    if (portrait) camera.setViewOffset(width, height, 0, height * 0.17 * (0.4 + params.shift * 0.6), width, height)
    else camera.setViewOffset(width, height, -width * 0.17 * params.shift, 0, width, height)
  }

  const frame = (ts: number) => {
    if (!running || disposed) return
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.05, (ts - (last || ts)) / 1000)
    last = ts
    elapsed += dt
    // Smorzamento del progresso: movimento fluido, nessun salto
    current += (target - current) * (1 - Math.exp(-dt * 7))
    if (Math.abs(target - current) < 0.00005) current = target
    pointer.sx += (pointer.x - pointer.sx) * (1 - Math.exp(-dt * 5))
    pointer.sy += (pointer.y - pointer.sy) * (1 - Math.exp(-dt * 5))

    sample(current, params)
    canvas.dataset.p = current.toFixed(3) + '/' + target.toFixed(3)
    update()
    renderer.render(scene, camera)

    if (!readyFired) {
      readyFired = true
      opts.onReady?.()
    }

    // DPR adattivo: scende se i frame sono lenti, risale se c'è margine
    ema += (dt * 1000 - ema) * 0.08
    if (ema > 24) {
      slow++
      fast = 0
    } else if (ema < 15) {
      fast++
      slow = 0
    } else {
      slow = 0
      fast = 0
    }
    if (slow > 40 && dpr > 0.8) {
      dpr = Math.max(0.8, dpr - 0.2)
      slow = 0
      applySize()
    } else if (fast > 240 && dpr < maxDpr) {
      dpr = Math.min(maxDpr, dpr + 0.2)
      fast = 0
      applySize()
    }
  }

  const update = () => {
    const P: Params = params
    const aspect = width / height

    look.set(P.lookX, P.lookY, P.lookZ)
    dir.set(P.camX - P.lookX, P.camY - P.lookY, P.camZ - P.lookZ)
    // Su schermi stretti la camera si allontana quanto serve a non tagliare il soggetto
    const need = P.halfW / (Math.tan((camera.fov * Math.PI) / 360) * aspect)
    const fit = aspect < 1 ? Math.min(3, Math.max(aspect < 0.7 ? 1.45 : 1.15, need / dir.length())) : aspect < 1.5 ? Math.min(3, Math.max(1, need / dir.length())) : 1
    dir.multiplyScalar(fit)
    pos.copy(look).add(dir)
    // Parallasse sottile della camera con il mouse
    pos.x += pointer.sx * 0.35 * P.mouse
    pos.y += pointer.sy * 0.18 * P.mouse
    camera.position.copy(pos)
    camera.lookAt(look)
    layout()

    key.position.set(look.x + 4.5, look.y + 6.5, look.z + 5.5)
    key.target.position.copy(look)
    rim.position.set(look.x - 5, look.y + 2.5, look.z - 5)
    rim.target.position.copy(look)
    rim2.position.set(look.x + 6, look.y + 1, look.z - 4)
    rim2.target.position.copy(look)
    rim.target.updateMatrixWorld()
    rim2.target.updateMatrixWorld()
    key.target.updateMatrixWorld()

    root.rotation.y = P.rotY + Math.sin(elapsed * 0.45) * 0.05 * (1 - P.grill) + pointer.sx * 0.5 * P.mouse
    root.rotation.x = -pointer.sy * 0.1 * P.mouse
    root.rotation.z = 0

    const patty = burger.patty
    const L = burger.layers
    for (let i = 0; i < L.length; i++) {
      const layer = L[i]
      const obj = layer.object
      const assembled = clamp01(P.assemble - i)
      let presence: number
      let y = layer.base + P.explode * i * STACK_GAP
      if (layer.key === 'patty') {
        presence = Math.max(assembled * (1 - P.grill), P.grill)
        y += (0.01 - y) * P.grill
      } else if (layer.key === 'cheddar') {
        presence = Math.max(assembled * (1 - P.grill), P.grill * P.cheddarIn)
        const onPatty = patty.height + 0.02
        y += (onPatty - y) * P.grill
      } else {
        presence = assembled * (1 - P.grill)
      }
      const e = easeOut(presence)
      obj.visible = presence > 0.003
      obj.position.y = y + (1 - e) * DROP
      obj.rotation.y = (1 - e) * (i % 2 ? 0.9 : -0.9)
    }

    patty.mesh.morphTargetInfluences![0] = 1 - clamp01(P.smash)
    patty.setCook(P.cook)
    burger.cheddar.mesh.morphTargetInfluences![0] = clamp01(P.melt)

    // Utensili: la pressa scende sul patty, la spatola resta appoggiata
    const t = P.tool
    tools.group.visible = t > 0.003
    const pressTop = patty.height + 0.08
    const hover = 2.6
    const pressY = pressTop + (1 - clamp01(P.press)) * (hover - pressTop)
    tools.press.position.set(0, pressY + (1 - easeOut(t)) * 4, 0)
    tools.press.rotation.y = -0.4
    tools.spatula.position.y = 0.02 + (1 - easeOut(t)) * 4

    steam.update(elapsed, P.steam * t, (height * dpr) / (2 * Math.tan((camera.fov * Math.PI) / 360)) * 0.55)

    projectLabels(P)
  }

  const projectLabels = (P: Params) => {
    if (!opts.onLabels) return
    if (P.labels < 0.01) {
      if (labelsShown) {
        labelsShown = false
        opts.onLabels(null, 0)
      }
      return
    }
    labelsShown = true
    burger.layers.forEach((layer, i) => {
      anchor.copy(layer.anchor)
      layer.object.localToWorld(anchor)
      anchor.project(camera)
      const pt = labelPts[i]
      // projectViewOffset: coordinate NDC già comprensive dell'offset
      pt.x = (anchor.x * 0.5 + 0.5) * width
      pt.y = (-anchor.y * 0.5 + 0.5) * height
      pt.visible = layer.object.visible && anchor.z < 1
    })
    opts.onLabels(labelPts, P.labels)
  }

  const onLost = (e: Event) => {
    e.preventDefault()
    setActive(false)
    opts.onContextLost?.()
  }
  canvas.addEventListener('webglcontextlost', onLost)

  const setActive = (active: boolean) => {
    if (disposed || active === running) return
    running = active
    if (active) {
      last = 0
      raf = requestAnimationFrame(frame)
    } else {
      cancelAnimationFrame(raf)
    }
  }

  applySize()
  sample(0, params)
  update()
  // La compilazione degli shader avviene in parallelo: il thread principale non si blocca
  try {
    await renderer.compileAsync(scene, camera)
  } catch {
    /* il primo render compilerà in modo sincrono */
  }
  if (!disposed) renderer.render(scene, camera)

  return {
    setProgress(p) {
      target = clamp01(p)
    },
    setPointer(x, y) {
      pointer.x = x
      pointer.y = y
    },
    setActive,
    resize() {
      if (disposed) return
      applySize()
      if (!running) {
        update()
        renderer.render(scene, camera)
      }
    },
    dispose() {
      if (disposed) return
      disposed = true
      running = false
      cancelAnimationFrame(raf)
      canvas.removeEventListener('webglcontextlost', onLost)
      scene.traverse((o) => {
        const m = o as THREE.Mesh
        if (m.geometry) m.geometry.dispose()
        const mat = m.material as THREE.Material | THREE.Material[] | undefined
        const list = Array.isArray(mat) ? mat : mat ? [mat] : []
        for (const x of list) {
          for (const v of Object.values(x)) if (v && (v as THREE.Texture).isTexture) (v as THREE.Texture).dispose()
          x.dispose()
        }
      })
      burger.extraGeometries.forEach((g) => g.dispose())
      steam.dispose()
      envScene.traverse((o) => {
        const m = o as THREE.Mesh
        if (m.geometry) m.geometry.dispose()
        const mat = m.material as THREE.Material | undefined
        mat?.dispose()
      })
      envRT.dispose()
      pmrem.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}
