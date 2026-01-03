import { useState, useEffect } from 'react'
import Login from './components/Login'
import LockScreen from './components/LockScreen'
import { motion, AnimatePresence } from 'framer-motion'
import { LogOut } from 'lucide-react'

function App() {
    const [isLoggedIn, setIsLoggedIn] = useState(false)
    const [isLocked, setIsLocked] = useState(false)

    useEffect(() => {
        const removeUnlocked = window.electron.ipcRenderer.on('session-unlocked', () => {
            setIsLocked(false)
            setIsLoggedIn(true)
        })

        const removeLoggedOut = window.electron.ipcRenderer.on('session-logged-out', () => {
            setIsLoggedIn(false)
            setIsLocked(false)
        })

        return () => {
            removeUnlocked()
            removeLoggedOut()
        }
    }, [])

    const handleLogout = async () => {
        await window.electron.ipcRenderer.invoke('logout')
    }

    return (
        <div className="relative w-full h-full bg-[#020617]">
            <AnimatePresence mode="wait">
                {!isLoggedIn && (
                    <motion.div
                        key="login"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 z-50"
                    >
                        <Login onLoginSuccess={() => setIsLoggedIn(true)} />
                    </motion.div>
                )}

                {isLocked && (
                    <motion.div
                        key="lock"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 z-50"
                    >
                        <LockScreen />
                    </motion.div>
                )}
            </AnimatePresence>

            {isLoggedIn && !isLocked && (
                <div className="fixed top-6 left-0 right-0 z-40 flex justify-center pointer-events-none">
                    <div className="flex items-center gap-4 px-6 py-3 rounded-2xl glass shadow-2xl pointer-events-auto border-white/10">
                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-2 text-slate-400 hover:text-red-400 transition-colors font-semibold"
                        >
                            <LogOut className="w-5 h-5" />
                            <span>Logout</span>
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}

export default App
