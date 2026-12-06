import { join } from 'node:path'
import { app, BrowserWindow, shell } from 'electron'

// Colore di fondo della finestra: uguale al fondo della pagina, così non c'è
// lampo chiaro all'apertura. Il valore "vero" dei colori starà in ui/.
const WINDOW_BACKGROUND = '#0f1114'

function createWindow(): void {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    title: 'Stato Solido',
    backgroundColor: WINDOW_BACKGROUND,
    show: false,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false
    }
  })

  win.once('ready-to-show', () => win.show())

  const devUrl = process.env['ELECTRON_RENDERER_URL']

  // I PDF dell'app (es. le derivazioni del capitolo trasporto, in renderer/public/dispense/)
  // si aprono in una finestra a parte con il lettore PDF integrato; i link esterni nel
  // browser di sistema, mai dentro l'app.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (isAppPdf(url, devUrl)) {
      return {
        action: 'allow',
        overrideBrowserWindowOptions: {
          width: 900,
          height: 1000,
          title: 'Stato Solido — dispense',
          backgroundColor: WINDOW_BACKGROUND,
          autoHideMenuBar: true,
          webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false, plugins: true }
        }
      }
    }
    if (url.startsWith('https:') || url.startsWith('http:')) void shell.openExternal(url)
    return { action: 'deny' }
  })

  if (!app.isPackaged && devUrl) {
    void win.loadURL(devUrl)
  } else {
    void win.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

/** Vero per un PDF servito dall'app stessa: file locale o, in sviluppo, dal server di Vite. */
function isAppPdf(url: string, devUrl: string | undefined): boolean {
  let parsed: URL
  try {
    parsed = new URL(url)
  } catch {
    return false
  }
  if (!parsed.pathname.toLowerCase().endsWith('.pdf')) return false
  if (parsed.protocol === 'file:') return true
  return devUrl !== undefined && url.startsWith(devUrl)
}

void app.whenReady().then(() => {
  createWindow()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
