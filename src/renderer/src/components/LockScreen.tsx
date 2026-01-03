import { useState } from 'react'
import { motion } from 'framer-motion'
import { Lock, ShieldAlert, RefreshCw } from 'lucide-react'

export default function LockScreen() {
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const handleRenew = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError('')

        try {
            const result = await window.electron.ipcRenderer.invoke('renew-session', password)
            if (result.success) {
                // App.tsx handles the state change via IPC listener
            } else {
                setError(result.error || 'Invalid password')
            }
        } catch (err) {
            setError('An error occurred')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="flex items-center justify-center min-h-screen bg-slate-950/90 backdrop-blur-md">
            <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="w-full max-w-md p-8 rounded-2xl glass border-red-500/30"
            >
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-500/20 mb-4">
                        <Lock className="w-8 h-8 text-red-500" />
                    </div>
                    <h2 className="text-2xl font-bold text-white mb-2">Session Expired</h2>
                    <p className="text-slate-400">Please contact the system administrator to renew your session.</p>
                </div>

                <form onSubmit={handleRenew} className="space-y-6">
                    <div className="relative">
                        <ShieldAlert className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                        <input
                            type="password"
                            placeholder="Admin Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full bg-slate-900/50 border border-slate-700 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-red-500 transition-all"
                            required
                        />
                    </div>

                    {error && (
                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="text-red-400 text-sm text-center"
                        >
                            {error}
                        </motion.p>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-red-600 hover:bg-red-500 text-white font-semibold py-3 rounded-xl flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                    >
                        {loading ? 'Renewing...' : 'Renew Session'}
                        {!loading && <RefreshCw className="w-5 h-5" />}
                    </button>
                </form>
            </motion.div>
        </div>
    )
}
