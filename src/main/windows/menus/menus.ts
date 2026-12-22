import { app, Menu, BrowserWindow } from 'electron'
import { openAboutWindow } from '../about'

const isMac = process.platform === 'darwin'

export const template: Electron.MenuItemConstructorOptions[] = [
  // macOS : le menu "À propos" vit dans le menu de l'application
  ...(isMac
    ? [{
        label: app.name,
        submenu: [
          { label: `À propos de ${app.name}`, click: () => openAboutWindow() },
          { type: 'separator' as const },
          { role: 'quit' as const },
        ],
      }]
    : []),
  // { role: 'viewMenu' }
   {
     label: 'View',
     submenu: [
       { role: 'reload' },
       { role: 'forceReload' },
       { role: 'toggleDevTools' },
       { type: 'separator' },
       { role: 'resetZoom' },
       { role: 'zoomIn' },
       { role: 'zoomOut' },
       { type: 'separator' },
       { role: 'togglefullscreen' }
     ]
   },

  {
    label: 'Édition',
    submenu: [
      { role: 'undo' }, { role: 'redo' }, { type: 'separator' },
      { role: 'cut' }, { role: 'copy' }, { role: 'paste' }, { role: 'selectAll' },
    ],
  },

  // Windows / Linux : dans le menu Aide
  {
    label: 'Aide',
    submenu: [
      ...(!isMac
        ? [{ label: `À propos de ${app.name}`, click: () => openAboutWindow() }]
        : []),
    ],
  },
]


