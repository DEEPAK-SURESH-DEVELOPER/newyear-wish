import { useEffect, useRef } from 'react'
import * as THREE from 'three/webgpu'
import { attribute, float, smoothstep, uniform, uv, vec2, vec3, positionLocal } from 'three/tsl'

const R = (a = 1, b = 0) => b + Math.random() * (a - b)

interface Rocket {
  startX: number
  startY: number
  targetX: number
  targetY: number
  text?: string
  shape?: 'heart'
  age: number
  flightTime: number
  trailTimer: number
  exploded: boolean
  head: THREE.Mesh
  color: string
}

interface TrailSpark {
  m: THREE.Mesh
  vy: number
  vx: number
  age: number
  maxAge: number
}

export default function Scene3D() {
  const host = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let dead = false
    let off = () => {}

    const renderer = new THREE.WebGPURenderer({ alpha: true, antialias: true })
    renderer
      .init()
      .then(() => {
        if (dead) return renderer.dispose()
        const mobile = innerWidth < 768
        const scene = new THREE.Scene()
        const cam = new THREE.PerspectiveCamera(48, 1, 0.1, 50)
        cam.position.z = 9

        const size = () => {
          renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.25 : 1.5))
          renderer.setSize(innerWidth, innerHeight)
          cam.aspect = innerWidth / innerHeight
          cam.updateProjectionMatrix()
        }
        size()
        host.current?.appendChild(renderer.domElement)

        // Delicate ambient champagne dust floating in background
        const nDust = mobile ? 38 : 85
        const dustGeo = new THREE.PlaneGeometry(1, 1)
        const dPosArr = new Float32Array(nDust * 3)
        const dColArr = new Float32Array(nDust * 3)
        const dSizeArr = new Float32Array(nDust)
        const palette = ['#e8cfa0', '#f6f1ea', '#e8a8b8', '#d99a6c']
        const tmp = new THREE.Color()

        for (let i = 0; i < nDust; i++) {
          dPosArr[i * 3] = R(13, -13)
          dPosArr[i * 3 + 1] = R(9, -9)
          dPosArr[i * 3 + 2] = R(3, -10)
          tmp.set(palette[R() < 0.72 ? (R(2) | 0) : R() < 0.86 ? 2 : 3]).toArray(dColArr, i * 3)
          dSizeArr[i] = R(0.14, 0.04)
        }

        dustGeo.setAttribute('aPos', new THREE.InstancedBufferAttribute(dPosArr, 3))
        dustGeo.setAttribute('aTint', new THREE.InstancedBufferAttribute(dColArr, 3))
        dustGeo.setAttribute('aSize', new THREE.InstancedBufferAttribute(dSizeArr, 1))

        const uTime = uniform(0)
        const dustMat = new THREE.MeshBasicNodeMaterial({
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
        const aPos = attribute('aPos', 'vec3')
        const aSize = attribute('aSize', 'float')
        const swayX = aPos.y.mul(0.4).add(uTime.mul(0.28)).sin().mul(0.32)
        const driftY = uTime.mul(0.22).add(aPos.x.mul(0.25)).sin().mul(0.55)
        dustMat.positionNode = positionLocal.mul(aSize).add(aPos).add(vec3(swayX, driftY, 0))
        dustMat.colorNode = attribute('aTint', 'vec3')
        const twinkle = uTime.mul(1.2).add(aPos.x.mul(2.4)).sin().mul(0.32).add(0.42)
        dustMat.opacityNode = smoothstep(0, 0.5, uv().distance(vec2(0.5)))
          .oneMinus()
          .mul(twinkle)

        const dustMesh = new THREE.InstancedMesh(dustGeo, dustMat, nDust)
        dustMesh.frustumCulled = false
        scene.add(dustMesh)

        const fx: { m: THREE.InstancedMesh; t: { value: number }; life: number }[] = []
        const rockets: Rocket[] = []
        const trailSparks: TrailSpark[] = []
        const sharedPlane = new THREE.PlaneGeometry(1, 1)

        const half = (z: number) => {
          const h = (cam.position.z - z) * 0.445
          return [h * cam.aspect, h]
        }

        const screenToWorld = (sx: number, sy: number, z = -0.4) => {
          const [w, h] = half(z)
          return [((sx / innerWidth) * 2 - 1) * w, (1 - (sy / innerHeight) * 2) * h]
        }

        // Rasterize crisp text into firework spark coordinates (e.g. "2027")
        const textPoints = (text: string) => {
          const c = document.createElement('canvas')
          c.width = 420
          c.height = 160
          const g = c.getContext('2d')!
          g.font = 'italic bold 126px Georgia, serif'
          g.textAlign = 'center'
          g.textBaseline = 'middle'
          g.fillText(text, 210, 80, 390)
          const data = g.getImageData(0, 0, 420, 160).data
          const pts: [number, number][] = []
          const step = mobile ? 4 : 3
          for (let y = 0; y < 160; y += step) {
            for (let x = 0; x < 420; x += step) {
              if (data[(y * 420 + x) * 4 + 3] > 128) {
                pts.push([(x - 210) / 145, (80 - y) / 145])
              }
            }
          }
          return pts
        }

        const makeGlowMat = (colorHex: string) => {
          const mat = new THREE.MeshBasicNodeMaterial({
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          })
          mat.colorNode = vec3(
            new THREE.Color(colorHex).r,
            new THREE.Color(colorHex).g,
            new THREE.Color(colorHex).b
          )
          mat.opacityNode = smoothstep(0, 0.5, uv().distance(vec2(0.5))).oneMinus()
          return mat
        }

        // Subtle champagne sparkle burst on touch / clicks
        const spawnSparkle = (cx: number, cy: number) => {
          const [wx, wy] = screenToWorld(cx, cy, 0)
          const n = mobile ? 75 : 130
          const off3 = new Float32Array(n * 3)
          const col = new Float32Array(n * 3)
          const c = new THREE.Color()
          for (let i = 0; i < n; i++) {
            const ang = R(Math.PI * 2)
            const z = R(1, -1)
            const q = Math.sqrt(1 - z * z)
            const spd = R(2.1, 0.45)
            off3.set([Math.cos(ang) * q * spd, Math.sin(ang) * q * spd, z * spd * 0.45], i * 3)
            c.set(R() < 0.3 ? '#f6f1ea' : R() < 0.78 ? '#e8cfa0' : '#d66b85').toArray(col, i * 3)
          }
          const g = new THREE.PlaneGeometry(1, 1)
          g.setAttribute('off', new THREE.InstancedBufferAttribute(off3, 3))
          g.setAttribute('tint', new THREE.InstancedBufferAttribute(col, 3))
          const t = uniform(0)
          const mat = new THREE.MeshBasicNodeMaterial({
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          })
          const spread = float(1).sub(t.mul(-2.8).exp())
          mat.positionNode = positionLocal
            .mul(0.085)
            .add(attribute('off', 'vec3').mul(spread))
            .sub(vec3(0, t.mul(t).mul(0.28), 0))
          mat.colorNode = attribute('tint', 'vec3')
          mat.opacityNode = smoothstep(0, 0.5, uv().distance(vec2(0.5)))
            .oneMinus()
            .mul(smoothstep(0.9, 2.2, t).oneMinus())

          const m = new THREE.InstancedMesh(g, mat, n)
          m.frustumCulled = false
          m.position.set(wx, wy, 0)
          scene.add(m)
          fx.push({ m, t, life: 2.3 })
        }

        // Parametric heart coordinates for crisp romantic heart bursts
        const heartPoints = (count: number) => {
          const pts: [number, number][] = []
          for (let i = 0; i < count; i++) {
            const a = (i / count) * Math.PI * 2
            const hx = 16 * Math.sin(a) ** 3
            const hy =
              13 * Math.cos(a) -
              5 * Math.cos(2 * a) -
              2 * Math.cos(3 * a) -
              Math.cos(4 * a)
            pts.push([hx / 16, hy / 16])
          }
          return pts
        }

        // Peak explosion burst (multi-layer willow, heart shape, or sky-text like "2027")
        const explodeAt = (wx: number, wy: number, text?: string, shape?: 'heart') => {
          dispatchEvent(new Event('firework-boom'))

          const isHeart = shape === 'heart'
          const pts = text ? textPoints(text) : null
          const n = isHeart ? (mobile ? 260 : 420) : pts ? pts.length : mobile ? 230 : 420
          const off3 = new Float32Array(n * 3)
          const col = new Float32Array(n * 3)
          const sizeArr = new Float32Array(n)
          const c = new THREE.Color()
          const themes = [
            ['#ffe8b8', '#e8cfa0', '#d9a46c'],
            ['#fff2f5', '#f2b6c4', '#c94c6b'],
            ['#fffaf0', '#f0d8a8', '#e8b6a0'],
          ]
          const chosen = themes[R(themes.length) | 0]

          const hPts = isHeart ? heartPoints(Math.round(n * 0.72)) : null

          for (let i = 0; i < n; i++) {
            if (isHeart && hPts) {
              const scale = mobile ? 1.85 : 2.55
              if (i < hPts.length) {
                const [hx, hy] = hPts[i]
                const jitter = R(1.06, 0.94)
                off3.set([hx * scale * jitter, hy * scale * jitter, R(0.18, -0.18)], i * 3)
                c.set(R() < 0.28 ? '#fff6f8' : R() < 0.72 ? '#ff82a4' : '#e8cfa0').toArray(col, i * 3)
                sizeArr[i] = mobile ? R(0.14, 0.085) : R(0.155, 0.09)
              } else {
                // Soft inner glowing embers filling the heart
                const a = R(Math.PI * 2)
                const hx = (16 * Math.sin(a) ** 3) / 16
                const hy = (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16
                const rad = R(0.86, 0.12)
                off3.set([hx * scale * rad, hy * scale * rad, R(0.25, -0.25)], i * 3)
                c.set(R() < 0.45 ? '#ffe8b8' : '#f26b8f').toArray(col, i * 3)
                sizeArr[i] = mobile ? R(0.11, 0.055) : R(0.12, 0.06)
              }
            } else if (pts) {
              const scale = mobile ? 1.55 : 2.25
              off3.set([pts[i][0] * scale, pts[i][1] * scale, R(0.2, -0.2)], i * 3)
              c.set(R() < 0.35 ? '#fffaf2' : '#f2d29b').toArray(col, i * 3)
              sizeArr[i] = mobile ? 0.11 : 0.125
            } else {
              const ang = R(Math.PI * 2)
              const elev = R(1, -1)
              const r = Math.sqrt(1 - elev * elev)
              const isInner = i < n * 0.24
              const isOuter = i > n * 0.72
              const spd = isInner ? R(1.35, 0.55) : isOuter ? R(3.6, 2.75) : R(2.65, 1.75)
              off3.set([Math.cos(ang) * r * spd, elev * spd, Math.sin(ang) * r * spd * 0.4], i * 3)
              c.set(isInner ? '#fffaf2' : chosen[R(chosen.length) | 0]).toArray(col, i * 3)
              sizeArr[i] = isInner ? R(0.11, 0.065) : isOuter ? R(0.12, 0.05) : R(0.135, 0.065)
            }
          }

          const g = new THREE.PlaneGeometry(1, 1)
          g.setAttribute('off', new THREE.InstancedBufferAttribute(off3, 3))
          g.setAttribute('tint', new THREE.InstancedBufferAttribute(col, 3))
          g.setAttribute('sz', new THREE.InstancedBufferAttribute(sizeArr, 1))
          const t = uniform(0)
          const mat = new THREE.MeshBasicNodeMaterial({
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          })
          const spread = float(1).sub(t.mul(isHeart || pts ? -2.8 : -2.3).exp())
          mat.positionNode = positionLocal
            .mul(attribute('sz', 'float'))
            .add(attribute('off', 'vec3').mul(spread))
            .sub(vec3(0, t.mul(t).mul(isHeart ? 0.18 : pts ? 0.14 : 0.58), 0))
          mat.colorNode = attribute('tint', 'vec3')
          const shimmer = t.mul(10).add(attribute('off', 'vec3').x.mul(5)).sin().mul(0.2).add(0.8)
          mat.opacityNode = smoothstep(0, 0.5, uv().distance(vec2(0.5)))
            .oneMinus()
            .mul(smoothstep(isHeart || pts ? 1.9 : 1.3, isHeart || pts ? 3.8 : 3.2, t).oneMinus())
            .mul(shimmer)

          const m = new THREE.InstancedMesh(g, mat, n)
          m.frustumCulled = false
          m.position.set(wx, wy, -0.4)
          scene.add(m)
          fx.push({ m, t, life: isHeart ? 3.9 : pts ? 3.6 : 3.3 })

          // Bright warm peak flash halo
          const flashGeo = new THREE.PlaneGeometry(1, 1)
          const flashT = uniform(0)
          const flashMat = new THREE.MeshBasicNodeMaterial({
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          })
          flashMat.positionNode = positionLocal.mul(float(1.2).add(flashT.mul(5.2)))
          flashMat.colorNode = isHeart ? vec3(1.0, 0.72, 0.8) : vec3(1.0, 0.92, 0.78)
          flashMat.opacityNode = smoothstep(0, 0.5, uv().distance(vec2(0.5)))
            .oneMinus()
            .mul(smoothstep(0.0, 0.42, flashT).oneMinus())
            .mul(0.7)
          const flashMesh = new THREE.InstancedMesh(flashGeo, flashMat, 1)
          flashMesh.frustumCulled = false
          flashMesh.position.set(wx, wy, -0.35)
          scene.add(flashMesh)
          fx.push({ m: flashMesh, t: flashT, life: 0.45 })
        }

        // Rose-petal splash radiating outward from a heart silhouette in all 360° directions
        const spawnRoseHeartSplash = (cx: number, cy: number) => {
          const [wx, wy] = screenToWorld(cx, cy, -0.1)
          const n = mobile ? 95 : 155
          const start3 = new Float32Array(n * 3)
          const vel3 = new Float32Array(n * 3)
          const col = new Float32Array(n * 3)
          const sizeArr = new Float32Array(n)
          const c = new THREE.Color()
          const petalColors = ['#b81c42', '#d63e64', '#f28aa6', '#8f0f2f', '#e8cfa0']

          for (let i = 0; i < n; i++) {
            const a = (i / n) * Math.PI * 2 + R(0.08, -0.08)
            const hx = (16 * Math.sin(a) ** 3) / 16
            const hy =
              (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16
            const ringScale = mobile ? 0.95 : 1.25
            start3.set([hx * ringScale, hy * ringScale, R(0.25, -0.25)], i * 3)

            // Burst outward from the heart shape to all sides
            const len = Math.max(0.25, Math.hypot(hx, hy))
            const speed = R(4.8, 2.2)
            vel3.set(
              [(hx / len) * speed + R(0.55, -0.55), (hy / len) * speed + R(0.55, -0.55), R(0.8, -0.8)],
              i * 3
            )
            c.set(petalColors[R() < 0.14 ? 4 : (R(4) | 0)]).toArray(col, i * 3)
            sizeArr[i] = R(0.26, 0.12)
          }

          const g = new THREE.PlaneGeometry(1, 1)
          g.setAttribute('aStart', new THREE.InstancedBufferAttribute(start3, 3))
          g.setAttribute('aVel', new THREE.InstancedBufferAttribute(vel3, 3))
          g.setAttribute('tint', new THREE.InstancedBufferAttribute(col, 3))
          g.setAttribute('sz', new THREE.InstancedBufferAttribute(sizeArr, 1))

          const t = uniform(0)
          const mat = new THREE.MeshBasicNodeMaterial({
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          })
          const spread = float(1).sub(t.mul(-2.1).exp())
          mat.positionNode = positionLocal
            .mul(attribute('sz', 'float'))
            .mul(vec3(1.0, 0.65, 1.0)) // soft oval petal aspect
            .add(attribute('aStart', 'vec3'))
            .add(attribute('aVel', 'vec3').mul(spread))
            .sub(vec3(0, t.mul(t).mul(0.28), 0))
          mat.colorNode = attribute('tint', 'vec3')
          mat.opacityNode = smoothstep(0, 0.5, uv().distance(vec2(0.5)))
            .oneMinus()
            .mul(smoothstep(1.2, 3.1, t).oneMinus())
            .mul(0.95)

          const m = new THREE.InstancedMesh(g, mat, n)
          m.frustumCulled = false
          m.position.set(wx, wy, -0.1)
          scene.add(m)
          fx.push({ m, t, life: 3.2 })
        }

        // Launch a real rocket rising from the bottom edge of the screen up to (cx, cy)
        const launchRocket = (cx: number, cy: number, text?: string, shape?: 'heart') => {
          dispatchEvent(new Event('firework-launch'))
          const [, h] = half(-0.4)
          const [tx, ty] = screenToWorld(cx, cy, -0.4)
          const [sx] = screenToWorld(cx + R(45, -45), innerHeight, -0.4)
          const headColor = shape === 'heart' ? '#ff9eb8' : text ? '#fff4d6' : R() < 0.65 ? '#ffd993' : '#ffbfd0'
          const head = new THREE.Mesh(sharedPlane, makeGlowMat(headColor))
          head.scale.setScalar(0.32)
          head.position.set(sx, -h - 0.5, -0.4)
          scene.add(head)

          rockets.push({
            startX: sx,
            startY: -h - 0.5,
            targetX: tx,
            targetY: ty,
            text,
            shape,
            age: 0,
            flightTime: R(0.88, 0.68),
            trailTimer: 0,
            exploded: false,
            head,
            color: headColor,
          })
        }

        const spawnTrailSpark = (x: number, y: number, color: string) => {
          const mat = makeGlowMat(color)
          const m = new THREE.Mesh(sharedPlane, mat)
          m.scale.setScalar(R(0.16, 0.08))
          m.position.set(x + R(0.06, -0.06), y - 0.08, -0.4)
          scene.add(m)
          trailSparks.push({
            m,
            vx: R(0.35, -0.35),
            vy: -R(1.6, 0.6),
            age: 0,
            maxAge: R(0.55, 0.3),
          })
        }

        let targetX = 0
        let targetY = 0
        let scrollRatio = 0

        const onPointer = (e: PointerEvent) => {
          targetX = (e.clientX / innerWidth - 0.5) * 0.65
          targetY = -(e.clientY / innerHeight - 0.5) * 0.45
        }
        const onScroll = () => {
          const max = Math.max(1, document.documentElement.scrollHeight - innerHeight)
          scrollRatio = window.scrollY / max
        }
        const onSparkle = (e: Event) => {
          const { x, y } = (e as CustomEvent).detail
          spawnSparkle(x, y)
        }
        const onFirework = (e: Event) => {
          const { x, y, text, shape } = (e as CustomEvent).detail
          launchRocket(x, y, text, shape)
        }
        const onRoseHeartSplash = (e: Event) => {
          const { x, y } = (e as CustomEvent).detail
          spawnRoseHeartSplash(x, y)
        }
        const onClick = (e: MouseEvent) => {
          if (!(e.target as Element).closest('button,input,textarea,a,article')) {
            spawnSparkle(e.clientX, e.clientY)
          }
        }

        addEventListener('pointermove', onPointer, { passive: true })
        addEventListener('scroll', onScroll, { passive: true })
        addEventListener('sparkle', onSparkle)
        addEventListener('firework', onFirework)
        addEventListener('rose-heart-splash', onRoseHeartSplash)
        addEventListener('click', onClick)
        addEventListener('resize', size)

        let last = performance.now()
        renderer.setAnimationLoop(now => {
          const dt = Math.min((now - last) / 1000, 0.05)
          last = now
          uTime.value = now * 0.001

          cam.position.x += (targetX - cam.position.x) * 0.035
          cam.position.y += (targetY - scrollRatio * 1.15 - cam.position.y) * 0.035
          cam.lookAt(0, -scrollRatio * 0.5, 0)

          // Update rising rockets from bottom to apex
          for (let i = rockets.length - 1; i >= 0; i--) {
            const r = rockets[i]
            r.age += dt
            const p = Math.min(1, r.age / r.flightTime)
            // Ease-out rocket deceleration toward apex
            const ease = 1 - Math.pow(1 - p, 2.4)
            const x = r.startX + (r.targetX - r.startX) * p
            const y = r.startY + (r.targetY - r.startY) * ease
            r.head.position.set(x, y, -0.4)
            r.head.scale.setScalar(0.32 * (1 - p * 0.35))

            r.trailTimer += dt
            if (r.trailTimer > 0.018 && p < 0.96) {
              r.trailTimer = 0
              spawnTrailSpark(x, y, r.color)
            }

            if (p >= 1) {
              scene.remove(r.head)
              ;(r.head.material as THREE.Material).dispose()
              explodeAt(r.targetX, r.targetY, r.text, r.shape)
              rockets.splice(i, 1)
            }
          }

          // Update falling trail sparks
          for (let i = trailSparks.length - 1; i >= 0; i--) {
            const s = trailSparks[i]
            s.age += dt
            s.m.position.x += s.vx * dt
            s.m.position.y += s.vy * dt
            s.vy -= 1.8 * dt
            const life = 1 - s.age / s.maxAge
            s.m.scale.setScalar(Math.max(0.01, life * 0.14))
            if (s.age >= s.maxAge) {
              scene.remove(s.m)
              ;(s.m.material as THREE.Material).dispose()
              trailSparks.splice(i, 1)
            }
          }

          // Update burst explosions
          for (let i = fx.length - 1; i >= 0; i--) {
            const f = fx[i]
            f.t.value += dt
            if (f.t.value > f.life) {
              scene.remove(f.m)
              f.m.geometry.dispose()
              ;(f.m.material as THREE.Material).dispose()
              fx.splice(i, 1)
            }
          }
          renderer.render(scene, cam)
        })

        off = () => {
          renderer.setAnimationLoop(null)
          removeEventListener('pointermove', onPointer)
          removeEventListener('scroll', onScroll)
          removeEventListener('sparkle', onSparkle)
          removeEventListener('firework', onFirework)
          removeEventListener('rose-heart-splash', onRoseHeartSplash)
          removeEventListener('click', onClick)
          removeEventListener('resize', size)
          for (const r of rockets) {
            scene.remove(r.head)
            ;(r.head.material as THREE.Material).dispose()
          }
          for (const s of trailSparks) {
            scene.remove(s.m)
            ;(s.m.material as THREE.Material).dispose()
          }
          for (const f of fx) {
            scene.remove(f.m)
            f.m.geometry.dispose()
            ;(f.m.material as THREE.Material).dispose()
          }
          sharedPlane.dispose()
          dustGeo.dispose()
          dustMat.dispose()
          renderer.domElement.remove()
          renderer.dispose()
        }
      })
      .catch(console.warn)

    return () => {
      dead = true
      off()
    }
  }, [])

  return <div ref={host} className="three-atmosphere" aria-hidden />
}
