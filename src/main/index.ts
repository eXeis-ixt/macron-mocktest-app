import { app, shell, BrowserWindow, BrowserView, ipcMain } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import { API_CONFIG } from './api-config'

let mainWindow: BrowserWindow
let websiteView: BrowserView

// ============================================================================
// DEMO EMAIL LIST - Add your demo emails here (used when API is disabled)
// ============================================================================
const DEMO_EMAILS = [
    'demo@macronworldwide.com',
    'test@macronworldwide.com',
    'student@macronworldwide.com',
    'user@macronworldwide.com',
    'admin@macronworldwide.com'
].map(email => email.toLowerCase())

function createWindow(): void {
    mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        show: false,
        autoHideMenuBar: true,
        webPreferences: {
            preload: join(__dirname, '../preload/index.js'),
            sandbox: false
        }
    })

    mainWindow.on('ready-to-show', () => {
        mainWindow.show()
    })

    mainWindow.webContents.setWindowOpenHandler((details) => {
        shell.openExternal(details.url)
        return { action: 'deny' }
    })

    if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
        mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
    } else {
        mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
    }

    // Initialize BrowserView for the website
    websiteView = new BrowserView({
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true
        }
    })
    
    // Prevent new windows/tabs from opening in BrowserView
    setupBrowserViewHandlers()
}

function setupBrowserViewHandlers() {
    // Prevent new windows/tabs from opening - navigate in same view instead
    websiteView.webContents.setWindowOpenHandler((details) => {
        // Load the URL in the same BrowserView instead of opening a new window/tab
        websiteView.webContents.loadURL(details.url)
        return { action: 'deny' }
    })
}

function unlockSession() {
    mainWindow.setBrowserView(websiteView)
    const [width, height] = mainWindow.getContentSize()
    websiteView.setBounds({ x: 0, y: 0, width, height })
    mainWindow.webContents.send('session-unlocked')
}

// Email validation using Laravel API
// Checks if email exists in the API response by searching through all pages
async function validateEmailViaAPI(email: string): Promise<boolean> {
    try {
        const normalizedEmail = email.toLowerCase().trim()
        let currentPage = 1
        let lastPage = 1
        
        // Fetch all pages to check if email exists
        do {
            const apiUrl = `${API_CONFIG.AUTH_API_URL}?per_page=${API_CONFIG.PER_PAGE}&page=${currentPage}`
            
            const response = await fetch(apiUrl, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                }
            })
            
            if (!response.ok) {
                console.error(`API request failed: ${response.status} ${response.statusText}`)
                return false
            }
            
            const result = await response.json()
            
            // Check if API response is valid
            if (!result.success || !Array.isArray(result.data)) {
                console.error('Invalid API response format')
                return false
            }
            
            // Check if email exists in current page
            const emailExists = result.data.some((item: { mail: string }) => 
                item.mail?.toLowerCase().trim() === normalizedEmail
            )
            
            if (emailExists) {
                return true
            }
            
            // Update pagination info
            if (result.meta) {
                lastPage = result.meta.last_page || 1
            } else {
                // If no meta, assume single page
                lastPage = 1
            }
            
            currentPage++
        } while (currentPage <= lastPage)
        
        // Email not found in any page
        return false
    } catch (error) {
        console.error('Error validating email via API:', error)
        return false
    }
}

ipcMain.handle('login', async (_, email: string) => {
    if (!email) {
        return { success: false, error: 'Email is required' }
    }
    
    // Basic email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
        return { success: false, error: 'Invalid email format' }
    }
    
    const normalizedEmail = email.toLowerCase().trim()
    let isValid = false
    
    if (API_CONFIG.USE_API) {
        // Use API validation
        isValid = await validateEmailViaAPI(normalizedEmail)
        if (!isValid) {
            return { success: false, error: 'Email not found in authorized list' }
        }
    } else {
        // Use demo email list validation
        isValid = DEMO_EMAILS.includes(normalizedEmail)
        if (!isValid) {
            return { success: false, error: 'Email not found in demo list. Please use a demo email.' }
        }
    }
    
    if (isValid) {
        unlockSession()
        websiteView.webContents.loadURL('https://macron-narsingi.com/ielts-cd/')
        return { success: true }
    }
    
    return { success: false, error: 'Email validation failed' }
})

ipcMain.handle('logout', async () => {
    mainWindow.removeBrowserView(websiteView)
    mainWindow.webContents.send('session-logged-out')
    return { success: true }
})

ipcMain.handle('renew-session', async (_, adminPassword) => {
    if (adminPassword === 'admin123') { // Simple mock admin check
        unlockSession()
        return { success: true }
    }
    return { success: false, error: 'Invalid Admin Password' }
})

app.whenReady().then(() => {
    electronApp.setAppUserModelId('com.macronworldwide.systemlock')

    app.on('browser-window-created', (_, window) => {
        optimizer.watchWindowShortcuts(window)
    })

    createWindow()

    app.on('activate', function () {
        if (BrowserWindow.getAllWindows().length === 0) createWindow()
    })
})

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit()
    }
})
