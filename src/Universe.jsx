import { useRef, useMemo, useState } from 'react'
import { Stars, Cloud, useScroll, Float, Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

/**
 * High-Fidelity Side Galaxy Component
 * Transitions from UI-like markers to deep space astronomical objects.
 */
function SideGalaxy({ type, position, rotation, scale = 1, color = "#60a5fa", name, distance }) {
    const group = useRef()
    const pointsRef = useRef()
    const [hovered, setHovered] = useState(false)
    
    // Total particle count - boosted for realism
    const count = type === 'spiral' ? 4000 : type === 'elliptical' ? 3000 : 2500

    const particles = useMemo(() => {
        const pos = new Float32Array(count * 3)
        const colors = new Float32Array(count * 3)
        const sizes = new Float32Array(count)
        
        const baseColor = new THREE.Color(color)
        const coreColor = new THREE.Color("#fffbe0") // Brilliant warm white/yellow core
        const rimColor = new THREE.Color("#1e1b4b").lerp(baseColor, 0.2) // Cool deep space blue-tinted rim

        for (let i = 0; i < count; i++) {
            const i3 = i * 3
            let x, y, z, r, theta, phi
            
            // Core density factor: lower value = more central concentration
            const t = Math.pow(Math.random(), 3.5) 

            if (type === 'spiral') {
                r = t * 18
                const arms = 2
                const armOffset = (i % arms) * (Math.PI * 2 / arms)
                // Logarithmic spiral math: r = a * e^(b*theta)
                // Here we use a simpler version: theta = log(r) or linear r
                const angle = r * 0.6 + armOffset + (Math.random() - 0.5) * 0.4
                x = Math.cos(angle) * r
                y = (Math.random() - 0.5) * (1.5 - t * 1.5) // Thinning edges
                z = Math.sin(angle) * r
                
                // Add "dust lanes" - slightly darker particles interspersed
                if (i % 5 === 0) {
                    const noise = (Math.random() - 0.5) * 0.8
                    x += Math.cos(angle + 0.2) * noise
                    z += Math.sin(angle + 0.2) * noise
                }
            } else if (type === 'elliptical') {
                r = t * 14
                theta = Math.random() * Math.PI * 2
                phi = Math.acos(2 * Math.random() - 1)
                x = r * Math.sin(phi) * Math.cos(theta)
                y = r * Math.sin(phi) * Math.sin(theta) * 0.65 // Oblate spheroid
                z = r * Math.cos(phi)
            } else {
                // Irregular: Multiple density centers
                const clusterId = i % 3
                const centers = [[5, 2, 0], [-4, -3, 2], [0, 0, -5]]
                const center = centers[clusterId]
                r = Math.random() * 8
                theta = Math.random() * Math.PI * 2
                phi = Math.random() * Math.PI
                x = center[0] + r * Math.sin(phi) * Math.cos(theta)
                y = center[1] + r * Math.sin(phi) * Math.sin(theta)
                z = center[2] + r * Math.cos(phi)
            }

            pos[i3] = x
            pos[i3 + 1] = y
            pos[i3 + 2] = z
            
            // Color Gradient: White Core -> Main Color -> Distant Rim
            const distRatio = r / 18
            const col = new THREE.Color()
            
            if (distRatio < 0.1) {
                col.copy(coreColor).lerp(baseColor, distRatio * 10)
            } else if (distRatio < 0.7) {
                col.copy(baseColor).lerp(rimColor, (distRatio - 0.1) / 0.6)
            } else {
                col.copy(rimColor).multiplyScalar(1 - (distRatio - 0.7) * 3) // Fading to black
            }
            
            colors[i3] = col.r
            colors[i3 + 1] = col.g
            colors[i3 + 2] = col.b
            
            // Core particles are smaller and brighter, rim particles are larger and fuzzier
            sizes[i] = (distRatio < 0.1 ? 0.08 : 0.15 + Math.random() * 0.2) * (1 - distRatio)
        }
        return { pos, colors, sizes }
    }, [color, count, type])

    useFrame((state, delta) => {
        if (!group.current) return
        
        // Slow independent rotation
        const rotSpeed = type === 'spiral' ? 0.04 : 0.02
        group.current.rotation.y += delta * rotSpeed * (hovered ? 2 : 1)
        
        // Tilt slightly towards the center path for gravitational alignment
        // group.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.1) * 0.05
    })

    return (
        <group 
            ref={group} 
            position={position} 
            rotation={rotation} 
            scale={scale}
            onPointerOver={() => setHovered(true)}
            onPointerOut={() => setHovered(false)}
        >
            {/* Core Center Point - Pure White Cluster done via particles, but one mesh for the "point of light" */}
            <mesh scale={0.2}>
                <sphereGeometry args={[1, 16, 16]} />
                <meshBasicMaterial color="#ffffff" transparent opacity={hovered ? 1 : 0.8} blending={THREE.AdditiveBlending} />
            </mesh>

            <points ref={pointsRef}>
                <bufferGeometry>
                    <bufferAttribute attach="attributes-position" count={count} array={particles.pos} itemSize={3} />
                    <bufferAttribute attach="attributes-color" count={count} array={particles.colors} itemSize={3} />
                </bufferGeometry>
                <pointsMaterial 
                    size={0.12} 
                    vertexColors 
                    transparent 
                    opacity={hovered ? 0.9 : 0.55} 
                    blending={THREE.AdditiveBlending} 
                    sizeAttenuation 
                    depthWrite={false}
                />
            </points>
            
            {/* Subtler interaction glow */}
            {hovered && (
                <mesh scale={8}>
                    <sphereGeometry args={[1, 32, 32]} />
                    <meshBasicMaterial color={color} transparent opacity={0.05} blending={THREE.AdditiveBlending} />
                </mesh>
            )}

            {hovered && (
                <Html distanceFactor={15}>
                    <div className="bg-black/80 backdrop-blur-xl border border-white/10 p-4 rounded-xl pointer-events-none select-none slide-in-bottom shadow-2xl min-w-[150px] galaxy-label">
                        <div className="flex flex-col gap-0.5">
                            <h4 className="text-[14px] font-black text-white uppercase tracking-[0.2em] leading-none bg-gradient-to-r from-white to-white/40 bg-clip-text text-transparent">{name}</h4>
                            <div className="flex items-center gap-2 mt-2">
                                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: color, boxShadow: `0 0 10px ${color}` }}></span>
                                <p className="text-[10px] text-white/50 uppercase font-mono tracking-tighter">{type.toUpperCase()} SYSTEM</p>
                            </div>
                            <div className="w-full h-px bg-white/10 my-2"></div>
                            <p className="text-[9px] text-cyan-400 font-mono tracking-widest opacity-80">EST. DISTANCE: {distance.toLocaleString()} LY</p>
                        </div>
                    </div>
                </Html>
            )}
        </group>
    )
}

export default function Universe() {
    const group = useRef()
    const scroll = useScroll()
    
    useFrame((state) => {
        if (!group.current) return
        
        const offset = scroll.offset
        // Slow down the fade out of universe stars to maintain background richness
        const opacity = 1 - Math.min(1, Math.max(0, (offset - 0.6) * 4))
        group.current.visible = opacity > 0.01

        group.current.traverse((child) => {
            if (child.isMesh || child.isPoints || child.isCloud) {
                if (child.material) {
                    child.material.transparent = true
                    const base = child.isCloud ? 0.2 : child.isPoints ? 0.6 : 0.3
                    child.material.opacity = base * opacity
                }
            }
        })
    })

    const galaxies = useMemo(() => {
        const types = ['spiral', 'elliptical', 'irregular']
        const colors = ["#9333ea", "#2563eb", "#db2777", "#0891b2", "#f59e0b", "#059669", "#7c3aed", "#c026d3", "#06b6d4"]
        const names = [
            "Veil of Orion", "Sombrero Primus", "Andromeda Delta", "Messier-81", 
            "Triangulum Sigma", "Pinwheel Omega", "Centaurus Major", "Bodes Cluster",
            "Whirlpool Alpha", "Black Eye Beta", "Cartwheel Gamma", "Cigar Delta",
            "Sunflower Epsilon", "Mayall VII", "Hoag Object", "Medusa Cluster",
            "Antennae Sigma", "Void Walker", "Zenith Prism"
        ]
        
        const manualGalaxies = [
            {
                type: 'spiral',
                name: 'Mid-Station Sigma',
                distance: 8200,
                position: [15, 10, -80], // Mid-range position
                rotation: [0.5, 0.2, 0.1],
                color: "#6366f1",
                scale: 1.8
            },
            {
                type: 'elliptical',
                name: 'Central Haze Alpha',
                distance: 9500,
                position: [-20, -15, -120], // Another mid-range position
                rotation: [0.1, 0.5, 0.3],
                color: "#fbbf24",
                scale: 1.2
            }
        ]

        const generatedGalaxies = Array.from({ length: 19 }).map((_, i) => {
            const type = types[i % types.length]
            // natural asymmetric distribution
            const angle = (i / 19) * Math.PI * 2 + (Math.random() - 0.5) * 1.5
            const dist = 60 + Math.random() * 120
            const depth = -40 - Math.random() * 200
            
            return {
                type,
                name: names[i % names.length] || `Object ${i+100}`,
                distance: Math.floor(4500 + Math.random() * 25000),
                position: [
                    Math.cos(angle) * dist,
                    Math.sin(angle) * dist * 0.5 + (Math.random() - 0.5) * 60,
                    depth
                ],
                rotation: [Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI],
                color: colors[i % colors.length],
                // Varied scales for hierarchy
                scale: type === 'spiral' ? 1.5 + Math.random() * 2 : 1 + Math.random() * 1.5
            }
        })

        return [...manualGalaxies, ...generatedGalaxies]
    }, [])

    return (
        <group ref={group}>
            {/* Layered Starfields for total coverage - filling every void */}
            <Stars radius={300} depth={60} count={20000} factor={7} saturation={1} fade speed={2} />
            <Stars radius={500} depth={100} count={45000} factor={4} saturation={1} fade speed={1} />
            <Stars radius={900} depth={200} count={35000} factor={2} saturation={0} fade speed={0.2} />
            <Stars radius={1500} depth={400} count={40000} factor={1.5} saturation={0} fade speed={0.1} />
            <Stars radius={2500} depth={1000} count={50000} factor={1} saturation={0} fade speed={0} />

            {/* Distant Nebula Gas Clouds */}
            <Cloud position={[-100, 50, -150]} color="#1e3a8a" opacity={0.04} speed={0.1} width={300} segments={10} />
            <Cloud position={[120, -40, -200]} color="#4c1d95" opacity={0.03} speed={0.15} width={250} segments={15} />
            <Cloud position={[0, -100, -300]} color="#701a75" opacity={0.02} speed={0.05} width={500} segments={20} />

            {galaxies.map((g, i) => (
                <SideGalaxy key={i} {...g} />
            ))}
        </group>
    )
}
