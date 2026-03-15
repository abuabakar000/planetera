import { motion, AnimatePresence } from 'framer-motion'
import { X, Cpu, Zap, Radio } from 'lucide-react'

export default function ContentPanel({ isOpen, onClose, data }) {
    return (
        <AnimatePresence>
            {isOpen && data && (
                <motion.div
                    initial={{ opacity: 0, x: 100, blur: '10px' }}
                    animate={{ opacity: 1, x: 0, blur: '0px' }}
                    exit={{ opacity: 0, x: 100, filter: 'blur(10px)' }}
                    transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                    className="fixed right-0 top-0 h-full w-full md:w-[500px] z-[100] p-4 md:p-8 pointer-events-none"
                >
                    <div className="glass-panel h-full w-full rounded-3xl md:rounded-l-3xl p-8 flex flex-col gap-8 relative overflow-y-auto border-l-4 border-cyan-500/50 shadow-[0_0_100px_rgba(0,243,255,0.15)] pointer-events-auto">
                        <button
                            onClick={onClose}
                            className="absolute top-8 right-8 text-zinc-400 hover:text-white transition-all hover:rotate-90 active:scale-90"
                        >
                            <X size={32} />
                        </button>

                        <div className="mt-12">
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2 }}
                            >
                                <span className="text-[10px] uppercase tracking-[0.5em] text-cyan-400 font-black mb-4 block animate-pulse">
                                    Object Identified // 0x{data.id}0FF
                                </span>
                                <h2 className="text-6xl font-black uppercase tracking-tighter neon-text mb-6 italic leading-none font-['Orbitron']">
                                    {data.title}
                                </h2>
                                <div className="h-1.5 w-32 bg-gradient-to-r from-cyan-500 via-purple-500 to-transparent rounded-full mb-10" />
                            </motion.div>
                        </div>

                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.4 }}
                            className="flex flex-col gap-8 text-zinc-300 leading-relaxed font-light"
                        >
                            <p className="text-xl font-medium text-white/90">
                                {data.desc}
                            </p>

                            <div className="grid grid-cols-1 gap-4 mt-4">
                                <div className="flex items-center gap-4 p-5 rounded-2xl border border-white/5 bg-white/5 backdrop-blur-md">
                                    <div className="p-3 rounded-xl bg-cyan-500/10 text-cyan-400">
                                        <Cpu size={20} />
                                    </div>
                                    <div>
                                        <div className="text-[9px] uppercase tracking-widest text-zinc-500 mb-0.5">Core Frequency</div>
                                        <div className="text-sm font-bold text-zinc-100 uppercase font-mono">2.44 THz // STABLE</div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4 p-5 rounded-2xl border border-white/5 bg-white/5 backdrop-blur-md">
                                    <div className="p-3 rounded-xl bg-purple-500/10 text-purple-400">
                                        <Radio size={20} />
                                    </div>
                                    <div>
                                        <div className="text-[9px] uppercase tracking-widest text-zinc-500 mb-0.5">Atmospheric Composition</div>
                                        <div className="text-sm font-bold text-zinc-100 uppercase font-mono">Neon 92% // Ionized Gas</div>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-8">
                                <button className="w-full py-5 rounded-2xl bg-cyan-500 text-black text-xs uppercase tracking-[0.3em] font-black hover:bg-cyan-400 transition-all active:scale-95 shadow-[0_0_30px_rgba(0,243,255,0.4)] flex items-center justify-center gap-3">
                                    <Zap size={16} fill="currentColor" />
                                    Launch Mission
                                </button>
                            </div>
                        </motion.div>

                        <div className="mt-auto pt-12 flex items-center justify-between text-[10px] text-zinc-600 uppercase tracking-widest font-bold">
                            <span>Sector: {data.id + 1}7-G</span>
                            <span className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-ping" />
                                Transmission Active
                            </span>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    )
}
