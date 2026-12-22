import { BrowserWindow, app } from 'electron'
import { join } from 'path'

let aboutWindow: BrowserWindow | null = null

export function openAboutWindow() {
  if (aboutWindow && !aboutWindow.isDestroyed()) {
    aboutWindow.focus()
    return
  }

  aboutWindow = new BrowserWindow({
    width: 380,
    height: 520,
    resizable: false,
    minimizable: false,
    title: `About ${app.name}`,
    parent: BrowserWindow.getFocusedWindow() ?? undefined,
    autoHideMenuBar: true,
    webPreferences: {
      sandbox: true,
      preload: join(__dirname, '../preload/index.js'), // ← ajouté
      contextIsolation: true, // Must be true for contextBridge
    },
  })

  if (process.env['ELECTRON_RENDERER_URL']) {
    aboutWindow.loadURL(`${process.env['ELECTRON_RENDERER_URL']}#/about`)
  } else {
    aboutWindow.loadFile(join(__dirname, '../renderer/index.html'), {
      hash: '/about',
    })
  }

  aboutWindow.on('closed', () => {
    aboutWindow = null
  })
}
