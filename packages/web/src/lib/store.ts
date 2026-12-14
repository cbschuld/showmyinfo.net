import { signal } from '@preact/signals'
import type { ServerInfo, ClientInfo } from '@showmyinfo/shared'

// State signals
export const serverInfo = signal<ServerInfo | null>(null)
export const clientInfo = signal<ClientInfo | null>(null)
