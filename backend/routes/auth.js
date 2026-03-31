const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getDb, saveDatabase } = require('../database');
const { JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

// POST /api/auth/register
router.post('/register', (req, res) => {
  try {
    const { nome, email, senha } = req.body;
    const db = getDb();

    if (!nome || !email || !senha) {
      return res.status(400).json({ error: 'Preencha todos os campos: nome, email e senha' });
    }

    if (senha.length < 4) {
      return res.status(400).json({ error: 'A senha deve ter pelo menos 4 caracteres' });
    }

    // Verificar se email já existe
    const existing = db.exec('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0 && existing[0].values.length > 0) {
      return res.status(400).json({ error: 'Este email já está cadastrado' });
    }

    // Hash da senha
    const hashedPassword = bcrypt.hashSync(senha, 10);

    // Inserir usuário
    db.run('INSERT INTO users (nome, email, senha) VALUES (?, ?, ?)', [nome, email, hashedPassword]);
    saveDatabase();

    // Pegar ID do último insert
    const result = db.exec('SELECT last_insert_rowid() as id');
    const userId = result[0].values[0][0];

    // Gerar token
    const token = jwt.sign({ id: userId, nome }, JWT_SECRET, { expiresIn: '24h' });

    res.status(201).json({
      message: 'Usuário cadastrado com sucesso!',
      user: { id: userId, nome, email },
      token
    });
  } catch (err) {
    console.error('Erro no registro:', err);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// POST /api/auth/login
router.post('/login', (req, res) => {
  try {
    const { email, senha } = req.body;
    const db = getDb();

    if (!email || !senha) {
      return res.status(400).json({ error: 'Preencha email e senha' });
    }

    // Buscar usuário
    const result = db.exec('SELECT * FROM users WHERE email = ?', [email]);
    if (result.length === 0 || result[0].values.length === 0) {
      return res.status(401).json({ error: 'Email ou senha incorretos' });
    }

    const columns = result[0].columns;
    const values = result[0].values[0];
    const user = {};
    columns.forEach((col, i) => { user[col] = values[i]; });

    // Verificar senha
    const validPassword = bcrypt.compareSync(senha, user.senha);
    if (!validPassword) {
      return res.status(401).json({ error: 'Email ou senha incorretos' });
    }

    // Gerar token
    const token = jwt.sign({ id: user.id, nome: user.nome }, JWT_SECRET, { expiresIn: '24h' });

    res.json({
      message: 'Login realizado com sucesso!',
      user: { id: user.id, nome: user.nome, email: user.email },
      token
    });
  } catch (err) {
    console.error('Erro no login:', err);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

module.exports = router;
