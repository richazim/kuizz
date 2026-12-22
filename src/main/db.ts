// main/db.ts
import { app } from 'electron'
import Database from 'better-sqlite3'
import { drizzle, type BetterSQLite3Database } from 'drizzle-orm/better-sqlite3'
import { migrate } from 'drizzle-orm/better-sqlite3/migrator'
import fs from 'node:fs'
import path from 'node:path'
import * as schemas from '../db/schemas'

export type DB = BetterSQLite3Database<typeof schemas>

// Dev : dossier du projet. Prod : copié dans resources (extraResources)
const migrationsFolder = app.isPackaged
  ? path.join(process.resourcesPath, 'drizzle')
  : path.join(process.cwd(), 'drizzle')

export function initDb(): DB {
  const dbPath = path.join(app.getPath('userData'), 'local_db.sqlite')

  // 1. S'assure que le dossier existe (on laisse remonter l'erreur : sans dossier, rien ne marche)
  fs.mkdirSync(path.dirname(dbPath), { recursive: true })

  // 2. Vérifie les migrations AVANT d'ouvrir la base (message clair, rien à fermer)
  const journal = path.join(migrationsFolder, 'meta', '_journal.json')
  if (!fs.existsSync(journal)) {
    throw new Error(`Migrations introuvables : ${journal}`)
  }

  // 3. Le fichier est créé ici s'il n'existe pas
  const sqlite = new Database(dbPath) // ← le chemin manquait

  try {
    sqlite.pragma('journal_mode = WAL')
    sqlite.pragma('foreign_keys = ON')

    const db = drizzle(sqlite, { schema: schemas })
    migrate(db, { migrationsFolder })

    return db
  } catch (err) {
    sqlite.close()
    throw err
  }
}
