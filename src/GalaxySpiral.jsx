import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useScroll, Cloud, Stars } from '@react-three/drei'

/**
 * Globular Cluster Component
 * Brilliant, dense markers.
 */
function GlobularCluster({ position, color = "#fff7ed", scale = 1.2, count = 1500 }) {
    const points = useRef()
    const particles = useMemo(() => {
        const pos = new Float32Array(count * 3)
        const cols = new Float32Array(count * 3)
        const baseColor = new THREE.Color(color)
        for (let i = 0; i < count; i++) {
            const i3 = i * 3
            const r = Math.pow(Math.random(), 2.5) * 5
            const theta = Math.random() * Math.PI * 2
            const phi = Math.acos(2 * Math.random() - 1)
            pos[i3] = Math.sin(phi) * Math.cos(theta) * r
            pos[i3 + 1] = Math.sin(phi) * Math.sin(theta) * r
            pos[i3 + 2] = Math.cos(phi) * r
            const col = baseColor.clone()
            if (Math.random() > 0.7) col.lerp(new THREE.Color("#ffffff"), 0.4)
            cols[i3] = col.r; cols[i3+1] = col.g; cols[i3+2] = col.b
        }
        return { pos, cols }
    }, [count, color])

    return (
        <group position={position} scale={scale}>
            <points ref={points}>
                <bufferGeometry>
                    <bufferAttribute attach="attributes-position" count={count} array={particles.pos} itemSize={3} />
                    <bufferAttribute attach="attributes-color" count={count} array={particles.cols} itemSize={3} />
                </bufferGeometry>
                <pointsMaterial size={0.15} vertexColors transparent opacity={0.7} blending={THREE.AdditiveBlending} sizeAttenuation depthWrite={false} />
            </points>
            <Cloud color={color} opacity={0.03} speed={0.1} width={10} segments={15} />
        </group>
    )
}

/**
 * Star-Forming Region
 * Faint colored nebula haze with embedded clusters.
 */
function NebulaRegion({ position, color, width = 40, opacity = 0.05 }) {
    return (
        <group position={position}>
            <Cloud color={color} opacity={opacity} speed={0.2} width={width} segments={20} />
            <GlobularCluster position={[0, 0, 0]} color={color} scale={0.8} count={400} />
        </group>
    )
}

function GalacticBulge({ count = 800 }) {
    const points = useRef()
    const scroll = useScroll()

    const particles = useMemo(() => {
        const positions = new Float32Array(count * 3)
        const colors = new Float32Array(count * 3)
        const coreColor = new THREE.Color("#fffbe0")
        const innerColor = new THREE.Color("#fbbf24")
        const outerColor = new THREE.Color("#6366f1")

        for (let i = 0; i < count; i++) {
            const i3 = i * 3
            const t = Math.pow(Math.random(), 2.5) 
            const radius = t * 25
            const theta = Math.random() * Math.PI * 2
            const phi = Math.acos(2 * Math.random() - 1)
            
            positions[i3] = Math.sin(phi) * Math.cos(theta) * radius
            positions[i3 + 1] = Math.sin(phi) * Math.sin(theta) * radius * 0.6
            positions[i3 + 2] = Math.cos(phi) * radius

            let col = innerColor.clone()
            if (t < 0.02) col.lerp(coreColor, 1 - (t * 50)) 
            else if (t > 0.6) col.lerp(outerColor, (t - 0.6) * 1.5)

            colors[i3] = col.r; colors[i3 + 1] = col.g; colors[i3 + 2] = col.b
        }
        return { positions, colors }
    }, [count])

    useFrame(() => {
        if (!points.current) return
        const offset = scroll.offset
        const opacity = Math.min(Math.max(0, (offset - 0.1) * 6), Math.max(0, (0.85 - offset) * 4))
        points.current.material.opacity = opacity * 0.8
        points.current.visible = opacity > 0.01
    })

    return (
        <points ref={points} scale={0.8}>
            <bufferGeometry>
                <bufferAttribute attach="attributes-position" count={count} array={particles.positions} itemSize={3} />
                <bufferAttribute attach="attributes-color" count={count} array={particles.colors} itemSize={3} />
            </bufferGeometry>
            <pointsMaterial size={0.05} vertexColors transparent blending={THREE.AdditiveBlending} sizeAttenuation depthWrite={false} />
        </points>
    )
}

/**
 * Thicker Volumetric Galactic Disk
 * Tri-layer density gradient + Parallax speed mapping.
 */
function VolumetricDisk({ count = 20000 }) {
    const points = useRef()
    const scroll = useScroll()
    
    const particles = useMemo(() => {
        const positions = new Float32Array(count * 3)
        const colors = new Float32Array(count * 3)
        const sizes = new Float32Array(count)
        const speeds = new Float32Array(count)
        
        const mainColor = new THREE.Color("#60a5fa")
        const deepColor = new THREE.Color("#1e1b4b")

        for (let i = 0; i < count; i++) {
            const i3 = i * 3
            const t = Math.pow(Math.random(), 1.1)
            const r = t * 120
            
            // Spiral arms
            const armCount = 4
            const armAngle = (i % armCount) * (Math.PI * 2 / armCount)
            const angle = r * 0.4 + armAngle + (Math.random() - 0.5) * 1.0
            
            // Tri-layer vertical thickness
            // Core Plane (very dense), Disk (medium), Outer Halo (sparse)
            const layer = Math.random()
            let y = 0
            if (layer < 0.6) { // Plane: 60% of stars
                y = (Math.random() - 0.5) * 8 * (1 - t)
            } else if (layer < 0.9) { // Intermediate: 30%
                y = (Math.random() - 0.5) * 30 
            } else { // Outer: 10%
                y = (Math.random() - 0.5) * 60
            }
            
            positions[i3] = Math.cos(angle) * r
            positions[i3 + 1] = y
            positions[i3 + 2] = Math.sin(angle) * r

            // Size variation: Tiny distant, Medium disk, Brighter foreground
            sizes[i] = Math.random() < 0.9 ? 0.08 : (Math.random() * 0.2 + 0.1)
            
            // Color mapping
            let col = mainColor.clone()
            if (t > 0.6) col.lerp(deepColor, (t - 0.6) / 0.4)
            const spectral = Math.random()
            if (spectral < 0.1) col.lerp(new THREE.Color("#93c5fd"), 0.7) // Blue
            else if (spectral > 0.8) col.lerp(new THREE.Color("#fbbf24"), 0.5) // Gold
            else if (spectral > 0.95) col.lerp(new THREE.Color("#f87171"), 0.6) // Red Giant

            colors[i3] = col.r; colors[i3 + 1] = col.g; colors[i3 + 2] = col.b
            
            // Parallax factor: Nearer (and central) stars move slightly faster
            speeds[i] = 0.0001 + (1 - t) * 0.0004
        }
        return { positions, colors, sizes, speeds }
    }, [count])

    useFrame(() => {
        if (!points.current) return
        const offset = scroll.offset
        points.current.rotation.y += 0.00015 
        
        const opacity = Math.min(Math.max(0, (offset - 0.1) * 6), Math.max(0, (0.85 - offset) * 4))
        points.current.material.opacity = opacity
        points.current.visible = opacity > 0.01
    })

    return (
        <points ref={points}>
            <bufferGeometry>
                <bufferAttribute attach="attributes-position" count={count} array={particles.positions} itemSize={3} />
                <bufferAttribute attach="attributes-color" count={count} array={particles.colors} itemSize={3} />
                <bufferAttribute attach="attributes-size" count={count} array={particles.sizes} itemSize={1} />
            </bufferGeometry>
            <pointsMaterial vertexColors transparent blending={THREE.AdditiveBlending} sizeAttenuation depthWrite={false} size={0.12} />
        </points>
    )
}

export default function GalaxySpiral() {
    const group = useRef()
    const scroll = useScroll()

    useFrame(() => {
        if (!group.current) return
        const offset = scroll.offset
        const opacity = Math.min(Math.max(0, (offset - 0.1) * 6), Math.max(0, (0.85 - offset) * 4))
        group.current.visible = opacity > 0.01
    })

    return (
        <group ref={group}>
            {/* 1. Volumetric Disk (20k Stars, Tri-layer depth) */}
            <VolumetricDisk />
            
            {/* 2. Thinned core (Preserved for scroll clarity) */}
            <GalacticBulge />

            {/* 3. Globular Clusters (Distinct Landmark Points) */}
            <GlobularCluster position={[60, 10, -30]} color="#fbbf24" scale={2} count={2000} />
            <GlobularCluster position={[-50, -15, 60]} color="#93c5fd" scale={1.5} count={1200} />
            <GlobularCluster position={[20, -25, -80]} color="#f87171" scale={2.5} count={1800} />

            {/* 4. Star-Forming Regions (Nebula variation) */}
            <NebulaRegion position={[80, 5, 20]} color="#ef4444" width={50} /> {/* Red Nebula */}
            <NebulaRegion position={[-70, 0, -40]} color="#a855f7" width={60} /> {/* Purple Nebula */}
            <NebulaRegion position={[10, 15, -100]} color="#3b82f6" width={70} /> {/* Blue Nebula */}

            {/* 5. Dark Dust Lanes & Voids */}
            <group>
                <Cloud position={[0, -5, 0]} color="#000000" opacity={0.06} speed={0.05} width={150} segments={30} />
                <Cloud position={[40, 0, 50]} color="#1e1b4b" opacity={0.04} speed={0.1} width={100} segments={25} />
            </group>

            {/* 6. Far Field Star Layer */}
            <Stars radius={200} depth={150} count={10000} factor={6} saturation={0} fade speed={0.2} />
        </group>
    )
}
