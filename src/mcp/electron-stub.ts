// Remplace le module `electron` quand la couche de données tourne hors Electron
// (serveur MCP). Seul `app.getPath('userData')` est utilisé par database.ts / profiles.ts.
import os from 'os'
import path from 'path'

function userData(): string {
  if (process.env.BANQUIER_USER_DATA) return process.env.BANQUIER_USER_DATA
  const home = os.homedir()
  // Même dossier qu'Electron : <appData>/<name du package.json>
  if (process.platform === 'win32') return path.join(process.env.APPDATA ?? path.join(home, 'AppData', 'Roaming'), 'banquier')
  if (process.platform === 'darwin') return path.join(home, 'Library', 'Application Support', 'banquier')
  return path.join(process.env.XDG_CONFIG_HOME ?? path.join(home, '.config'), 'banquier')
}

export const app = {
  getPath: (_name: string): string => userData()
}
