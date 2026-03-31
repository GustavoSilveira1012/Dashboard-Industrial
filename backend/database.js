const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'dashboard.db');

let db = null;

async function initDatabase() {
  const SQL = await initSqlJs();

  if (fs.existsSync(DB_PATH)) {
    const buffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(buffer);
  } else {
    db = new SQL.Database();
  }

  // Tabela de usuários
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      senha TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Tabela de máquinas
  db.run(`
    CREATE TABLE IF NOT EXISTS machines (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      temperatura REAL NOT NULL DEFAULT 0,
      pressao REAL NOT NULL DEFAULT 0,
      velocidade REAL NOT NULL DEFAULT 0,
      trava TEXT NOT NULL DEFAULT 'TRAVADO',
      estado TEXT NOT NULL DEFAULT 'DESLIGADO',
      localizacao TEXT NOT NULL DEFAULT '',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Dados iniciais
  const result = db.exec('SELECT COUNT(*) FROM machines');
  const count = result[0].values[0][0];

  if (count === 0) {
    const machines = [
      ['Forno Industrial 1', 85.5, 4.2, 1450, 'LIBERADO', 'LIGADO', 'Linha A'],
      ['Caldeira Principal', 120.3, 7.8, 0, 'TRAVADO', 'DESLIGADO', 'Linha B'],
      ['Esteira Transportadora', 45.0, 2.1, 320, 'LIBERADO', 'LIGADO', 'Linha A'],
      ['Compressor de Ar', 60.2, 8.5, 1800, 'TRAVADO', 'LIGADO', 'Linha C'],
    ];

    for (const m of machines) {
      db.run(
        'INSERT INTO machines (nome, temperatura, pressao, velocidade, trava, estado, localizacao) VALUES (?, ?, ?, ?, ?, ?, ?)',
        m
      );
    }
    console.log('Máquinas iniciais inseridas!');
  }

  saveDatabase();
  return db;
}

function saveDatabase() {
  if (db) {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(DB_PATH, buffer);
  }
}

function getDb() {
  return db;
}

module.exports = { initDatabase, getDb, saveDatabase };
