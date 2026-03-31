const express = require('express');
const { getDb, saveDatabase } = require('../database');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// Helper: converter resultado do sql.js para array de objetos
function rowsToObjects(result) {
  if (!result || result.length === 0) return [];
  const columns = result[0].columns;
  return result[0].values.map(row => {
    const obj = {};
    columns.forEach((col, i) => { obj[col] = row[i]; });
    return obj;
  });
}

// Todas as rotas de sensores requerem autenticação
router.use(authMiddleware);

// GET /api/sensors — Listar todos os sensores
router.get('/', (req, res) => {
  try {
    const db = getDb();
    const result = db.exec('SELECT * FROM sensors ORDER BY id ASC');
    const sensors = rowsToObjects(result);
    res.json(sensors);
  } catch (err) {
    console.error('Erro ao listar sensores:', err);
    res.status(500).json({ error: 'Erro ao listar sensores' });
  }
});

// GET /api/sensors/:id — Buscar sensor por ID
router.get('/:id', (req, res) => {
  try {
    const db = getDb();
    const result = db.exec('SELECT * FROM sensors WHERE id = ?', [Number(req.params.id)]);
    const sensors = rowsToObjects(result);
    if (sensors.length === 0) {
      return res.status(404).json({ error: 'Sensor não encontrado' });
    }
    res.json(sensors[0]);
  } catch (err) {
    console.error('Erro ao buscar sensor:', err);
    res.status(500).json({ error: 'Erro ao buscar sensor' });
  }
});

// POST /api/sensors — Criar novo sensor
router.post('/', (req, res) => {
  try {
    const db = getDb();
    const { nome, tipo, valor, unidade, status, localizacao } = req.body;

    if (!nome || !tipo || !valor || !unidade || !localizacao) {
      return res.status(400).json({ error: 'Preencha todos os campos obrigatórios' });
    }

    db.run(
      'INSERT INTO sensors (nome, tipo, valor, unidade, status, localizacao, updated_at) VALUES (?, ?, ?, ?, ?, ?, datetime("now"))',
      [nome, tipo, valor, unidade, status || 'ativo', localizacao]
    );
    saveDatabase();

    const result = db.exec('SELECT * FROM sensors WHERE id = last_insert_rowid()');
    const sensor = rowsToObjects(result)[0];
    res.status(201).json(sensor);
  } catch (err) {
    console.error('Erro ao criar sensor:', err);
    res.status(500).json({ error: 'Erro ao criar sensor' });
  }
});

// PUT /api/sensors/:id — Atualizar sensor
router.put('/:id', (req, res) => {
  try {
    const db = getDb();
    const { nome, tipo, valor, unidade, status, localizacao } = req.body;
    const id = Number(req.params.id);

    const existing = db.exec('SELECT * FROM sensors WHERE id = ?', [id]);
    if (existing.length === 0 || existing[0].values.length === 0) {
      return res.status(404).json({ error: 'Sensor não encontrado' });
    }

    const current = rowsToObjects(existing)[0];

    db.run(
      `UPDATE sensors SET nome = ?, tipo = ?, valor = ?, unidade = ?, status = ?, localizacao = ?, updated_at = datetime("now") WHERE id = ?`,
      [
        nome || current.nome,
        tipo || current.tipo,
        valor !== undefined ? valor : current.valor,
        unidade || current.unidade,
        status || current.status,
        localizacao || current.localizacao,
        id
      ]
    );
    saveDatabase();

    const result = db.exec('SELECT * FROM sensors WHERE id = ?', [id]);
    const sensor = rowsToObjects(result)[0];
    res.json(sensor);
  } catch (err) {
    console.error('Erro ao atualizar sensor:', err);
    res.status(500).json({ error: 'Erro ao atualizar sensor' });
  }
});

// DELETE /api/sensors/:id — Deletar sensor
router.delete('/:id', (req, res) => {
  try {
    const db = getDb();
    const id = Number(req.params.id);

    const existing = db.exec('SELECT * FROM sensors WHERE id = ?', [id]);
    if (existing.length === 0 || existing[0].values.length === 0) {
      return res.status(404).json({ error: 'Sensor não encontrado' });
    }

    db.run('DELETE FROM sensors WHERE id = ?', [id]);
    saveDatabase();

    res.json({ message: 'Sensor excluído com sucesso' });
  } catch (err) {
    console.error('Erro ao deletar sensor:', err);
    res.status(500).json({ error: 'Erro ao deletar sensor' });
  }
});

module.exports = router;
