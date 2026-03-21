
// 
import 'dotenv/config'
import db from '.'
/* ------------------------------------------------------------------ */
/* Types */
/* ------------------------------------------------------------------ */

export interface SyncTransport {
  send(channel: string, payload: unknown): void
}

/* ------------------------------------------------------------------ */
/* Sync Setup */
/* ------------------------------------------------------------------ */

export function setupSync(transport: SyncTransport) {
  const remoteURL = process.env.MAIN_VITE_COUCHDB_URL
  // If the environment variable is missing, stop here
  if (!remoteURL) {
    console.error('❌ Sync failed: COUCHDB_URL is not defined in .env')
    return null
  }
  const sync = db
    .sync(remoteURL, {
      live: true,
      retry: true,
      batch_size: 100,
    })
    .on('active', () => {
      console.log('POS is Online & Syncing')
      transport.send('sync:status', { state: 'active' })
    })
    .on('paused', () => {
      console.log('POS is Offline / Synced')
      transport.send('sync:status', { state: 'paused' })
    })
    .on('change', (info) => {
      // Only notify UI when data is coming FROM CouchDB
      if (info.direction === 'pull') {
        transport.send('db-remote-update', info)
      }
    })
    // .on('error', (err) => {
    //   console.error('Sync Error:', err)
    //   transport.send('sync:error', {
    //     message: err?.message ?? 'Unknown sync error',
    //   })
    // })
    .on('error', (err: unknown) => {
      if (err instanceof Error) {
        console.error('Sync Error:', err.message)
      } else {
        console.error('Sync Error:', err)
      }
    })

  return sync
}
