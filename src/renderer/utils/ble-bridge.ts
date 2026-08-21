export interface BikeData {
  power: number
  cadence: number
  hr: number
}

interface BleBridgeAPI {
  scan(): Promise<{ ok: boolean; name?: string; error?: string }>
  setPower(watts: number): Promise<void>
  disconnect(): Promise<void>
  onData(cb: (data: BikeData) => void): void
  onConnect(cb: (name: string) => void): void
  onDisconnect(cb: (msg: string) => void): void
}

declare global {
  interface Window {
    bleBridge?: BleBridgeAPI
  }
}

const mockBridge: BleBridgeAPI = {
  scan: async () => ({ ok: false, error: '瀏覽器預覽無 BLE，請用 Electron 或維持模擬模式' }),
  setPower: async () => {},
  disconnect: async () => {},
  onData: () => {},
  onConnect: () => {},
  onDisconnect: () => {},
}

export const BleBridge: BleBridgeAPI = window.bleBridge ?? mockBridge
