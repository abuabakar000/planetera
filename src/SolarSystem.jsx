import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Float, Html, useScroll } from '@react-three/drei'
import * as THREE from 'three'

function Orbit({ radius, color = "#ffffff", opacity = 0.08 }) {
    return (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[radius, 0.005, 8, 128]} />
            <meshBasicMaterial color={color} transparent opacity={opacity} />
        </mesh>
    )
}

function PlanetRings({ radius, color }) {
    const points = useRef()
    const particles = useMemo(() => {
        const count = 3000
        const pos = new Float32Array(count * 3)
        for (let i = 0; i < count; i++) {
            const i3 = i * 3
            const r = radius + (Math.random() - 0.5) * 1.5
            const theta = Math.random() * Math.PI * 2
            pos[i3] = Math.cos(theta) * r
            pos[i3 + 1] = (Math.random() - 0.5) * 0.1
            pos[i3 + 2] = Math.sin(theta) * r
        }
        return pos
    }, [radius])

    return (
        <points ref={points} rotation={[0.2, 0, 0]}>
            <bufferGeometry>
                <bufferAttribute attach="attributes-position" count={3000} array={particles} itemSize={3} />
            </bufferGeometry>
            <pointsMaterial size={0.03} color={color} transparent opacity={0.4} blending={THREE.AdditiveBlending} sizeAttenuation depthWrite={false} />
        </points>
    )
}

function LocalPlanet({ position, color, size, name, speed, hasRings, hasHaze, onClick, opacity = 1 }) {
    const groupRef = useRef()
    useFrame((state) => {
        const t = state.clock.getElapsedTime() * speed
        if (groupRef.current) {
            groupRef.current.position.x = Math.cos(t) * position
            groupRef.current.position.z = Math.sin(t) * position
        }
    })

    return (
        <group ref={groupRef}>
            <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
                <group onClick={(e) => { e.stopPropagation(); onClick(); }}>
                    {/* Core Planet */}
                    <mesh>
                        <sphereGeometry args={[size, 32, 32]} />
                        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.5} roughness={0.4} metalness={0.7} transparent opacity={opacity} />
                    </mesh>

                    {/* Atmospheric Haze/Glow */}
                    {hasHaze && (
                        <mesh scale={1.2}>
                            <sphereGeometry args={[size, 32, 32]} />
                            <meshBasicMaterial color={color} transparent opacity={0.15} blending={THREE.AdditiveBlending} side={THREE.BackSide} />
                        </mesh>
                    )}

                    {/* Planetary Rings */}
                    {hasRings && <PlanetRings radius={size * 2} color={color} />}
                </group>

                <Html distanceFactor={12}>
                    <div style={{ opacity }} className="text-[9px] uppercase tracking-[0.2em] text-zinc-300 font-medium whitespace-nowrap pointer-events-none select-none -translate-y-8">{name}</div>
                </Html>
            </Float>
        </group>
    )
}

/**
 * Particle-Based Sun Glow
 * Replaces the 'geometric circles' with fuzzy additive particles.
 */
function SolarCorona({ count = 2000 }) {
    const points = useRef()
    const particles = useMemo(() => {
        const pos = new Float32Array(count * 3)
        const colors = new Float32Array(count * 3)
        const col = new THREE.Color("#f59e0b")
        for (let i = 0; i < count; i++) {
            const i3 = i * 3
            // Radial density: focused around the sun surface
            const r = 4 + Math.pow(Math.random(), 2) * 8
            const theta = Math.random() * Math.PI * 2
            const phi = Math.acos(2 * Math.random() - 1)
            pos[i3] = Math.sin(phi) * Math.cos(theta) * r
            pos[i3 + 1] = Math.sin(phi) * Math.sin(theta) * r
            pos[i3 + 2] = Math.cos(phi) * r
            colors[i3] = col.r; colors[i3 + 1] = col.g; colors[i3 + 2] = col.b
        }
        return { pos, colors }
    }, [count])

    return (
        <points ref={points}>
            <bufferGeometry>
                <bufferAttribute attach="attributes-position" count={count} array={particles.pos} itemSize={3} />
                <bufferAttribute attach="attributes-color" count={count} array={particles.colors} itemSize={3} />
            </bufferGeometry>
            <pointsMaterial size={0.15} vertexColors transparent opacity={0.3} blending={THREE.AdditiveBlending} sizeAttenuation depthWrite={false} />
        </points>
    )
}

export default function SolarSystem({ onPlanetSelect }) {
    const group = useRef()
    const scroll = useScroll()
    const planets = useMemo(() => [
        { id: 'mercury', name: 'Mercury', color: '#9ca3af', size: 0.4, dist: 12, speed: 0.8 },
        { id: 'venus', name: 'Venus', color: '#fcd34d', size: 0.7, dist: 18, speed: 0.6, hasHaze: true },
        { id: 'earth', name: 'Earth', color: '#3b82f6', size: 0.75, dist: 25, speed: 0.5, hasHaze: true },
        { id: 'mars', name: 'Mars', color: '#ef4444', size: 0.5, dist: 32, speed: 0.4 },
        { id: 'jupiter', name: 'Jupiter', color: '#d97706', size: 1.8, dist: 45, speed: 0.2, hasHaze: true },
        { id: 'saturn', name: 'Saturn', color: '#fbbf24', size: 1.5, dist: 60, speed: 0.15, hasRings: true },
        { id: 'uranus', name: 'Uranus', color: '#6ee7b7', size: 1.1, dist: 75, speed: 0.1, hasHaze: true },
        { id: 'neptune', name: 'Neptune', color: '#6366f1', size: 1.1, dist: 85, speed: 0.08, hasHaze: true },
    ], [])

    useFrame(() => {
        if (!group.current) return
        const opacity = Math.min(1, Math.max(0, (scroll.offset - 0.6) * 5))
        group.current.visible = opacity > 0.01
        group.current.traverse((child) => {
            if (child.isMesh && child.material) {
                child.material.transparent = true
                child.material.opacity = (child.geometry.type === 'TorusGeometry' ? 0.1 : 1) * opacity
            }
            if (child.isPoints && child.material) child.material.opacity = 0.4 * opacity
            if (child.isPointLight) child.intensity = 12 * opacity
        })
    })

    return (
        <group ref={group}>
            {/* 1. Natural Solar Core (Point) */}
            <mesh scale={0.05}><sphereGeometry args={[1, 32, 32]} /><meshBasicMaterial color="#ffffff" transparent blending={THREE.AdditiveBlending} /></mesh>

            {/* 2. Main Stellar Body */}
            <mesh>
                <sphereGeometry args={[4, 64, 64]} />
                <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={15} transparent />
                <pointLight intensity={12} distance={150} color="#f59e0b" />
            </mesh>

            {/* 3. Particle-Based Corona (REPLACES MESH HALOS) */}
            <SolarCorona />

            {planets.map((p) => (
                <group key={p.id}>
                    <Orbit radius={p.dist} color={p.color} />
                    <LocalPlanet 
                        position={p.dist} 
                        color={p.color} 
                        size={p.size} 
                        name={p.name} 
                        speed={p.speed} 
                        hasRings={p.hasRings}
                        hasHaze={p.hasHaze}
                        onClick={() => onPlanetSelect(p)} 
                    />
                </group>
            ))}
        </group>
    )
}
