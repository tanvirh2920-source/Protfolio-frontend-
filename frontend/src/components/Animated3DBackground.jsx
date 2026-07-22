import { useEffect, useRef, useMemo } from 'react'
import * as THREE from 'three'

/**
 * Animated3DBackground
 *
 * A full-screen, fixed Three.js particle-mesh animation that renders behind
 * all page content.  Particles drift organically through 3D space while
 * nearby ones are connected by luminous lines – giving a living neural-
 * network / constellation look.
 *
 * Props:
 *   variant – 'default' | 'admin'   (changes colour palette)
 *   intensity – 0..1  (particle density multiplier, default 1)
 */
export default function Animated3DBackground({ variant = 'default', intensity = 1 }) {
  const mountRef = useRef(null)

  // Colour schemes
  const palette = useMemo(() => {
    if (variant === 'admin') {
      return {
        particleColor: new THREE.Color('#f59e0b'),
        lineColor: new THREE.Color('#f59e0b'),
        secondaryColor: new THREE.Color('#6366f1'),
        fogColor: new THREE.Color('#0a0a0a'),
        bgColor: new THREE.Color('#0a0a0a'),
      }
    }
    return {
      particleColor: new THREE.Color('#6366f1'),
      lineColor: new THREE.Color('#6366f1'),
      secondaryColor: new THREE.Color('#06b6d4'),
      fogColor: new THREE.Color('#0a0a0a'),
      bgColor: new THREE.Color('#0a0a0a'),
    }
  }, [variant])

  useEffect(() => {
    const container = mountRef.current
    if (!container) return

    // ── Renderer ────────────────────────────────────────────
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(window.innerWidth, window.innerHeight)
    renderer.setClearColor(palette.bgColor, 1)
    container.appendChild(renderer.domElement)

    // ── Scene + fog ─────────────────────────────────────────
    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(palette.fogColor, 0.0008)

    // ── Camera ──────────────────────────────────────────────
    const camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      1,
      4000
    )
    camera.position.z = 1000

    // ── Particles ───────────────────────────────────────────
    const PARTICLE_COUNT = Math.floor(220 * intensity)
    const SPREAD = 1200

    // Positions + velocities
    const positions  = new Float32Array(PARTICLE_COUNT * 3)
    const velocities = new Float32Array(PARTICLE_COUNT * 3)
    const colors     = new Float32Array(PARTICLE_COUNT * 3)

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3
      positions[i3]     = (Math.random() - 0.5) * SPREAD * 2
      positions[i3 + 1] = (Math.random() - 0.5) * SPREAD * 2
      positions[i3 + 2] = (Math.random() - 0.5) * SPREAD * 2

      velocities[i3]     = (Math.random() - 0.5) * 0.4
      velocities[i3 + 1] = (Math.random() - 0.5) * 0.4
      velocities[i3 + 2] = (Math.random() - 0.5) * 0.4

      // Blend between primary / secondary colour
      const t = Math.random()
      const c = new THREE.Color().lerpColors(palette.particleColor, palette.secondaryColor, t)
      colors[i3]     = c.r
      colors[i3 + 1] = c.g
      colors[i3 + 2] = c.b
    }

    const particleGeometry = new THREE.BufferGeometry()
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))

    const particleMaterial = new THREE.PointsMaterial({
      size: 3,
      vertexColors: true,
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    })

    const particleSystem = new THREE.Points(particleGeometry, particleMaterial)
    scene.add(particleSystem)

    // ── Lines between nearby particles ──────────────────────
    const MAX_LINE_DIST = 200
    const MAX_LINES = 600

    const linePositions = new Float32Array(MAX_LINES * 6)
    const lineColors    = new Float32Array(MAX_LINES * 6)
    const lineGeometry  = new THREE.BufferGeometry()
    lineGeometry.setAttribute('position', new THREE.BufferAttribute(linePositions, 3))
    lineGeometry.setAttribute('color', new THREE.BufferAttribute(lineColors, 3))
    lineGeometry.setDrawRange(0, 0)

    const lineMaterial = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.25,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })

    const lineSegments = new THREE.LineSegments(lineGeometry, lineMaterial)
    scene.add(lineSegments)

    // ── Floating geometric shapes ───────────────────────────
    const shapes = []
    const shapeGeo = [
      new THREE.IcosahedronGeometry(30, 0),
      new THREE.OctahedronGeometry(25, 0),
      new THREE.TetrahedronGeometry(22, 0),
      new THREE.TorusGeometry(20, 5, 8, 12),
    ]

    for (let i = 0; i < 5; i++) {
      const geo = shapeGeo[i % shapeGeo.length]
      const mat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? palette.particleColor : palette.secondaryColor,
        wireframe: true,
        transparent: true,
        opacity: 0.12,
        blending: THREE.AdditiveBlending,
      })
      const mesh = new THREE.Mesh(geo, mat)
      mesh.position.set(
        (Math.random() - 0.5) * SPREAD * 1.5,
        (Math.random() - 0.5) * SPREAD * 1.5,
        (Math.random() - 0.5) * SPREAD
      )
      mesh.userData = {
        rotSpeed: {
          x: (Math.random() - 0.5) * 0.005,
          y: (Math.random() - 0.5) * 0.005,
          z: (Math.random() - 0.5) * 0.005,
        },
        floatSpeed: 0.0003 + Math.random() * 0.0005,
        floatOffset: Math.random() * Math.PI * 2,
      }
      scene.add(mesh)
      shapes.push(mesh)
    }

    // ── Mouse interaction ───────────────────────────────────
    const mouse = { x: 0, y: 0 }
    function onMouseMove(e) {
      mouse.x = (e.clientX / window.innerWidth) * 2 - 1
      mouse.y = -(e.clientY / window.innerHeight) * 2 + 1
    }
    window.addEventListener('mousemove', onMouseMove, { passive: true })

    // ── Resize ──────────────────────────────────────────────
    function onResize() {
      camera.aspect = window.innerWidth / window.innerHeight
      camera.updateProjectionMatrix()
      renderer.setSize(window.innerWidth, window.innerHeight)
    }
    window.addEventListener('resize', onResize)

    // ── Animation loop ──────────────────────────────────────
    let animFrame
    const clock = new THREE.Clock()

    function animate() {
      animFrame = requestAnimationFrame(animate)
      const elapsed = clock.getElapsedTime()

      // Update particle positions
      const pos = particleGeometry.attributes.position.array
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const i3 = i * 3
        pos[i3]     += velocities[i3]
        pos[i3 + 1] += velocities[i3 + 1]
        pos[i3 + 2] += velocities[i3 + 2]

        // Wrap around boundaries
        for (let j = 0; j < 3; j++) {
          if (pos[i3 + j] > SPREAD)  pos[i3 + j] = -SPREAD
          if (pos[i3 + j] < -SPREAD) pos[i3 + j] = SPREAD
        }
      }
      particleGeometry.attributes.position.needsUpdate = true

      // Update connecting lines
      let lineCount = 0
      const lp = lineGeometry.attributes.position.array
      const lc = lineGeometry.attributes.color.array

      for (let i = 0; i < PARTICLE_COUNT && lineCount < MAX_LINES; i++) {
        for (let j = i + 1; j < PARTICLE_COUNT && lineCount < MAX_LINES; j++) {
          const i3 = i * 3
          const j3 = j * 3
          const dx = pos[i3] - pos[j3]
          const dy = pos[i3+1] - pos[j3+1]
          const dz = pos[i3+2] - pos[j3+2]
          const distSq = dx*dx + dy*dy + dz*dz

          if (distSq < MAX_LINE_DIST * MAX_LINE_DIST) {
            const idx = lineCount * 6
            lp[idx]   = pos[i3]
            lp[idx+1] = pos[i3+1]
            lp[idx+2] = pos[i3+2]
            lp[idx+3] = pos[j3]
            lp[idx+4] = pos[j3+1]
            lp[idx+5] = pos[j3+2]

            const alpha = 1 - Math.sqrt(distSq) / MAX_LINE_DIST
            const lnCol = palette.lineColor
            lc[idx]   = lnCol.r * alpha
            lc[idx+1] = lnCol.g * alpha
            lc[idx+2] = lnCol.b * alpha
            lc[idx+3] = lnCol.r * alpha
            lc[idx+4] = lnCol.g * alpha
            lc[idx+5] = lnCol.b * alpha

            lineCount++
          }
        }
      }
      lineGeometry.setDrawRange(0, lineCount * 2)
      lineGeometry.attributes.position.needsUpdate = true
      lineGeometry.attributes.color.needsUpdate = true

      // Rotate shapes
      shapes.forEach((mesh) => {
        const { rotSpeed, floatSpeed, floatOffset } = mesh.userData
        mesh.rotation.x += rotSpeed.x
        mesh.rotation.y += rotSpeed.y
        mesh.rotation.z += rotSpeed.z
        mesh.position.y += Math.sin(elapsed * floatSpeed * 60 + floatOffset) * 0.3
      })

      // Gentle camera sway from mouse
      camera.position.x += (mouse.x * 100 - camera.position.x) * 0.02
      camera.position.y += (mouse.y * 60 - camera.position.y) * 0.02
      camera.lookAt(scene.position)

      // Slow rotation of the whole particle system
      particleSystem.rotation.y = elapsed * 0.02
      particleSystem.rotation.x = Math.sin(elapsed * 0.01) * 0.1

      renderer.render(scene, camera)
    }

    animate()

    // ── Cleanup ─────────────────────────────────────────────
    return () => {
      cancelAnimationFrame(animFrame)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('resize', onResize)

      // Dispose Three.js resources
      particleGeometry.dispose()
      particleMaterial.dispose()
      lineGeometry.dispose()
      lineMaterial.dispose()
      shapes.forEach((m) => { m.geometry.dispose(); m.material.dispose() })
      shapeGeo.forEach((g) => g.dispose())
      renderer.dispose()

      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [palette, intensity])

  return (
    <div
      ref={mountRef}
      className="fixed inset-0 z-0"
      style={{ pointerEvents: 'none' }}
      aria-hidden="true"
    />
  )
}
