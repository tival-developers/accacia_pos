// src/main/config/store.ts
import Store from 'electron-store'

type ConfigSchema = {
  couchdbUrl: string
}

export const store = new Store<ConfigSchema>({
  defaults: {
    couchdbUrl: 'http://admin:tival98K@127.0.0.1:5984/pos-accacia',
  },
})
