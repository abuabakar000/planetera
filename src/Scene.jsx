import { useRef, useState, useMemo, Suspense, useEffect } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { ScrollControls, useScroll, Html, AdaptiveDpr, OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import Universe from './Universe'
import GalaxySpiral from './GalaxySpiral'
import SolarSystem from './SolarSystem'
import PlanetFocus from './PlanetFocus'

function CosmicJourney({ onPlanetSelect, activePlanet }) {
    const scroll = useScroll()
    const groupRef = useRef()
    const universeRef = useRef()
    const galaxyRef = useRef()
    const solarSystemRef = useRef()

    useFrame((state) => {
        if (activePlanet) return

        const offset = scroll.offset // 0 to 1
        
        // Calculate progress values first to avoid ReferenceErrors
        const galaxyProgress = Math.min(1, Math.max(0, offset * 1.5))
        const ssProgress = Math.min(1, Math.max(0, (offset - 0.48) * 2.5))

        // 1. Universe
        if (universeRef.current) {
            universeRef.current.position.z = offset * 400
        }
        
        // 2. Galaxy - Fly straight through the cinematic band
        if (galaxyRef.current) {
            galaxyRef.current.position.y = 0
            galaxyRef.current.position.x = 0 // Remove horizontal panning to target star
            galaxyRef.current.position.z = -200 + galaxyProgress * 400
            galaxyRef.current.scale.setScalar(0.1 + galaxyProgress * 4) 
        }

        // 3. Solar System - Emerges as we fly through the galactic center
        if (solarSystemRef.current) {
            solarSystemRef.current.position.z = -600 + ssProgress * 600
            solarSystemRef.current.scale.setScalar(0.0001 + ssProgress * 0.9999)
        }

        // Camera movements
        state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, 80 - offset * 70, 0.1)
        state.camera.fov = THREE.MathUtils.lerp(35, 55, offset)
        state.camera.updateProjectionMatrix()
    })

    return (
        <group ref={groupRef}>
            <group ref={universeRef}>
                <Universe />
            </group>
            <group ref={galaxyRef}>
                <GalaxySpiral />
            </group>
            <group ref={solarSystemRef}>
                <SolarSystem onPlanetSelect={onPlanetSelect} />
            </group>
        </group>
    )
}

function PlanetDetailOverlay({ planet, onClose }) {
    if (!planet) return null

    const specs = {
        earth: { radius: '6,371 km', gravity: '9.8 m/s²', temp: '15°C', moons: 'Moon' },
        mars: { radius: '3,389 km', gravity: '3.7 m/s²', temp: '-60°C', moons: 'Phobos, Deimos' },
        saturn: { radius: '58,232 km', gravity: '10.4 m/s²', temp: '-140°C', moons: '82 Moons' },
    }

    const data = specs[planet.id] || {}

    return (
        <div className="fixed inset-0 z-50 pointer-events-none flex items-center justify-end p-12">
            <div className="w-80 glass-panel p-8 flex flex-col gap-6 pointer-events-auto border-l-4 border-cyan-500 animate-in slide-in-from-right duration-700">
                <div>
                    <h2 className="text-4xl font-black uppercase tracking-tighter neon-text mb-1">{planet.name}</h2>
                    <div className="h-0.5 w-16 bg-cyan-500/50" />
                </div>

                <div className="grid grid-cols-1 gap-4">
                    {Object.entries(data).map(([key, value]) => (
                        <div key={key} className="flex flex-col">
                            <span className="text-[10px] uppercase tracking-widest text-zinc-500">{key}</span>
                            <span className="text-sm font-mono text-cyan-400">{value}</span>
                        </div>
                    ))}
                </div>

                <button 
                    onClick={onClose}
                    className="mt-4 px-6 py-2 border border-cyan-500/30 hover:bg-cyan-500/10 transition-colors text-[10px] uppercase tracking-[0.4em] text-cyan-400 font-bold"
                >
                    Return to Orbit
                </button>
            </div>
        </div>
    )
}

function Loader() {
    return (
        <Html center>
            <div className="flex flex-col items-center gap-4">
                <div className="w-12 h-12 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin shadow-[0_0_15px_rgba(0,243,255,0.5)]" />
                <div className="text-[10px] uppercase tracking-[0.5em] text-cyan-400 font-black animate-pulse whitespace-nowrap">Initializing Celestial Architecture</div>
            </div>
        </Html>
    )
}

export default function Scene() {
    const [selectedPlanet, setSelectedPlanet] = useState(null)

    return (
        <div className="w-full h-full absolute inset-0 bg-black overflow-hidden">
            <Canvas shadows dpr={[1, 2]} camera={{ position: [0, 0, 80], fov: 40 }} gl={{ antialias: true, stencil: false }}>
                <AdaptiveDpr pixelated />

                <ambientLight intensity={0.5} />
                
                <Suspense fallback={<Loader />}>
                    {!selectedPlanet ? (
                        <ScrollControls pages={8} damping={0.3}>
                            <CosmicJourney onPlanetSelect={setSelectedPlanet} activePlanet={selectedPlanet} />
                        </ScrollControls>
                    ) : (
                        <group>
                            <PlanetFocus planet={selectedPlanet} />
                            <OrbitControls enablePan={false} enableZoom={true} minDistance={10} maxDistance={30} />
                        </group>
                    )}
                </Suspense>
            </Canvas>

            <PlanetDetailOverlay 
                planet={selectedPlanet} 
                onClose={() => setSelectedPlanet(null)} 
            />
        </div>
    )
}
