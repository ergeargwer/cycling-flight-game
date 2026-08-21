import { ipcMain, BrowserWindow } from 'electron'
import { BleManager } from './ble-manager'

export function registerIpcHandlers(
  ble: BleManager,
  win: BrowserWindow | null,
): void {
  ipcMain.handle('ble:scan', async () => {
    try {
      await ble.scan()
      return { ok: true, name: ble.deviceName }
    } catch (e: any) {
      return { ok: false, error: e.message }
    }
  })

  ipcMain.handle('ble:set-power', (_event, watts: number) => {
    ble.sendTargetPower(watts)
    return { ok: true }
  })

  ipcMain.handle('ble:disconnect', () => {
    ble.disconnect()
    return { ok: true }
  })

  ble.on('data', (data) => {
    win?.webContents.send('ble:data', data)
  })
  ble.on('connect', (name) => {
    win?.webContents.send('ble:connected', name)
  })
  ble.on('disconnect', (msg) => {
    win?.webContents.send('ble:disconnected', msg)
  })
}
