import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Float, MeshDistortMaterial, Stars } from '@react-three/drei'
import * as THREE from 'three'

function Moon({ distance, size, speed, color }) {
    const meshRef = useRef()
    useFrame((state) => {
        const t = state.clock.getElapsedTime() * speed
        meshRef.current.position.x = Math.cos(t) * distance
        meshRef.current.position.z = Math.sin(t) * distance
        meshRef.current.rotation.y += 0.01
    })

    return (
        <mesh ref={meshRef}>
            <sphereGeometry args={[size, 16, 16]} />
            <meshStandardMaterial color={color} roughness={0.8} />
        </mesh>
    )
}

export default function PlanetFocus({ planet }) {
    const planetRef = useRef()
    const atmosphereRef = useRef()

    useFrame(() => {
        if (planetRef.current) {
            planetRef.current.rotation.y += 0.002
        }
        if (atmosphereRef.current) {
            atmosphereRef.current.rotation.y += 0.001
            atmosphereRef.current.rotation.z += 0.001
        }
    })

    if (!planet) return null

    return (
        <group>
            <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
            
            <Float speed={1} rotationIntensity={0.2} floatIntensity={0.2}>
                {/* Main Planet Body */}
                <mesh ref={planetRef}>
                    <sphereGeometry args={[5, 64, 64]} />
                    <meshStandardMaterial 
                        color={planet.color} 
                        roughness={0.4} 
                        metalness={0.6}
                        emissive={planet.color}
                        emissiveIntensity={0.2}
                    />
                </mesh>

                {/* Atmosphere Layer */}
                <mesh ref={atmosphereRef} scale={1.05}>
                    <sphereGeometry args={[5, 64, 64]} />
                    <MeshDistortMaterial
                        color={planet.color}
                        speed={1}
                        distort={0.1}
                        transparent
                        opacity={0.2}
                        side={THREE.DoubleSide}
                    />
                </mesh>

                {/* Atmosphere Outer Glow */}
                <mesh scale={1.15}>
                    <sphereGeometry args={[5, 32, 32]} />
                    <meshPhongMaterial
                        color={planet.color}
                        transparent
                        opacity={0.1}
                        side={THREE.BackSide}
                        blending={THREE.AdditiveBlending}
                    />
                </mesh>
            </Float>

            {/* Example Moons */}
            <Moon distance={10} size={0.4} speed={0.8} color="#94a3b8" />
            {planet.id === 'mars' && <Moon distance={12} size={0.3} speed={0.5} color="#cbd5e1" />}
            {planet.id === 'saturn' && (
                <group rotation={[Math.PI / 2.5, 0, 0]}>
                    <mesh>
                        <torusGeometry args={[8, 1, 2, 64]} />
                        <meshStandardMaterial color={planet.color} transparent opacity={0.4} />
                    </mesh>
                </group>
            )}

            <ambientLight intensity={0.5} />
            <pointLight position={[20, 20, 20]} intensity={2} color={planet.color} />
        </group>
    )
}
