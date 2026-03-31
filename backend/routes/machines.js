const express = require('express');
const { getDb, saveDatabase } = require('../database');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

function rowsToObjects(result) {
  if (!result || result.length === 0) return [];
  const columns = result[0].columns;
  return result[0].values.map(row => {
    const obj = {};
    columns.forEach((col, i) => { obj[col] = row[i]; });
    return obj;
  });
}

router.use(authMiddleware);

// GET /api/machines — Listar todas
router.get('/', (req, res) => {
  try {
    const db = getDb();
    const result = db.exec('SELECT * FROM machines ORDER BY id ASC');
    res.json(rowsToObjects(result));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao listar máquinas' });
  }
});

// GET /api/machines/:id — Buscar por ID
router.get('/:id', (req, res) => {
  try {
    const db = getDb();
    const result = db.exec('SELECT * FROM machines WHERE id = ?', [Number(req.params.id)]);
    const machines = rowsToObjects(result);
    if (machines.length === 0) return res.status(404).json({ error: 'Máquina não encontrada' });
    res.json(machines[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao buscar máquina' });
  }
});

// POST /api/machines — Criar
router.post('/', (req, res) => {
  try {
    const db = getDb();
    const { nome, localizacao } = req.body;
    if (!nome) return res.status(400).json({ error: 'Nome é obrigatório' });

    db.run(
      'INSERT INTO machines (nome, localizacao) VALUES (?, ?)',
      [nome, localizacao || '']
    );
    saveDatabase();

    const result = db.exec('SELECT * FROM machines WHERE id = last_insert_rowid()');
    res.status(201).json(rowsToObjects(result)[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao criar máquina' });
  }
});

// PUT /api/machines/:id — Atualizar todos os campos
router.put('/:id', (req, res) => {
  try {
    const db = getDb();
    const id = Number(req.params.id);
    const { nome, temperatura, pressao, velocidade, trava, estado, localizacao } = req.body;

    const existing = db.exec('SELECT * FROM machines WHERE id = ?', [id]);
    if (existing.length === 0 || existing[0].values.length === 0) {
      return res.status(404).json({ error: 'Máquina não encontrada' });
    }
    const current = rowsToObjects(existing)[0];

    db.run(
      `UPDATE machines SET nome=?, temperatura=?, pressao=?, velocidade=?, trava=?, estado=?, localizacao=?, updated_at=datetime("now") WHERE id=?`,
      [
        nome !== undefined ? nome : current.nome,
        temperatura !== undefined ? temperatura : current.temperatura,
        pressao !== undefined ? pressao : current.pressao,
        velocidade !== undefined ? velocidade : current.velocidade,
        trava !== undefined ? trava : current.trava,
        estado !== undefined ? estado : current.estado,
        localizacao !== undefined ? localizacao : current.localizacao,
        id
      ]
    );
    saveDatabase();

    const result = db.exec('SELECT * FROM machines WHERE id = ?', [id]);
    res.json(rowsToObjects(result)[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao atualizar máquina' });
  }
});

// DELETE /api/machines/:id
router.delete('/:id', (req, res) => {
  try {
    const db = getDb();
    const id = Number(req.params.id);
    const existing = db.exec('SELECT * FROM machines WHERE id = ?', [id]);
    if (existing.length === 0 || existing[0].values.length === 0) {
      return res.status(404).json({ error: 'Máquina não encontrada' });
    }
    db.run('DELETE FROM machines WHERE id = ?', [id]);
    saveDatabase();
    res.json({ message: 'Máquina excluída' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao excluir' });
  }
});

module.exports = router;
