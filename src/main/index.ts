import { app, dialog, ipcMain, Menu, shell } from 'electron'

import { makeAppWithSingleInstanceLock } from 'lib/electron-app/factories/app/instance'
import { makeAppSetup } from 'lib/electron-app/factories/app/setup'
import { loadReactDevtools } from 'lib/electron-app/utils'
import { ENVIRONMENT } from 'shared/constants'
import { MainWindow } from './windows/main'
import { waitFor } from 'shared/utils'
import { registerDbHandlers } from './db-handlers'
import { initDb } from './db'
import { template } from './windows/menus/menus'



makeAppWithSingleInstanceLock(async () => {
  await app.whenReady().then(() => {

  })

  Menu.setApplicationMenu(Menu.buildFromTemplate(template))

  ipcMain.handle('app:getName', () => app.getName())
  ipcMain.handle('app:getVersion', () => app.getVersion())
  ipcMain.handle('app:openExternal', async (_event, url: string) => {
    // Sécurité : n'autoriser que https
    const parsed = new URL(url)
    if (parsed.protocol !== 'https:') {
      throw new Error('Only https links are allowed')
    }
    await shell.openExternal(url)
  })

  // 1. Base + migrations, avant toute fenêtre
  try {
    const db = initDb()
    // 2. Les handlers n'existent qu'une fois les migrations réussies
    registerDbHandlers(db)
  } catch (err) {
    dialog.showErrorBox(
      'Database error',
      err instanceof Error ? err.message : String(err)
    )
    app.quit()
    return
  }

  const window = await makeAppSetup(MainWindow)


  if (ENVIRONMENT.IS_DEV) {
    await loadReactDevtools()
    /* This trick is necessary to get the new
      React Developer Tools working at app initial load.
      Otherwise, it only works on manual reload.
    */
    window.webContents.once('devtools-opened', async () => {
      await waitFor(1000)
      window.webContents.reload()
    })
  }
})
