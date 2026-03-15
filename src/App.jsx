import Scene from './Scene'

function App() {
  return (
    <main className="relative w-full h-screen">
      <Scene />

      {/* UI Overlay Layer */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none flex flex-col justify-between p-8 z-10">
        {/* Header removed */}

        <footer className="pointer-events-auto flex justify-between items-end">
          <div className="flex flex-col gap-2">
            <span className="text-[10px] uppercase tracking-[0.3em] text-zinc-500">Coordinates</span>
            <span className="text-xs font-mono text-cyan-400">GXL-772 // 0.22.44</span>
          </div>
          <div className="text-[10px] uppercase tracking-[0.3em] text-zinc-500 max-w-[200px] text-right">
            Scroll to travel through the celestial architecture
          </div>
        </footer>
      </div>
    </main>
  )
}

export default App
