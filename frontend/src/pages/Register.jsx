import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiUserPlus } from 'react-icons/fi';
import api from '../services/api';

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ nome: '', email: '', senha: '', confirmarSenha: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!form.nome || !form.email || !form.senha) {
      setError('Preencha todos os campos');
      return;
    }

    if (form.senha !== form.confirmarSenha) {
      setError('As senhas não coincidem');
      return;
    }

    if (form.senha.length < 4) {
      setError('A senha deve ter pelo menos 4 caracteres');
      return;
    }

    setLoading(true);
    try {
      await api.post('/auth/register', {
        nome: form.nome,
        email: form.email,
        senha: form.senha,
      });

      setSuccess('Cadastro realizado com sucesso! Redirecionando para login...');
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      setError(err.response?.data?.error || 'Erro ao cadastrar. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo">
            <div className="auth-logo-icon">🏭</div>
          </div>
          <h1>Criar Conta</h1>
          <p>Dashboard Industrial IoT</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {error && <div className="error-message">{error}</div>}
          {success && <div className="success-message">{success}</div>}

          <div className="form-group">
            <label htmlFor="register-nome">Nome</label>
            <input
              id="register-nome"
              type="text"
              name="nome"
              placeholder="Seu nome completo"
              value={form.nome}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="register-email">Email</label>
            <input
              id="register-email"
              type="email"
              name="email"
              placeholder="seu@email.com"
              value={form.email}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="register-senha">Senha</label>
            <input
              id="register-senha"
              type="password"
              name="senha"
              placeholder="Mínimo 4 caracteres"
              value={form.senha}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="register-confirmar">Confirmar Senha</label>
            <input
              id="register-confirmar"
              type="password"
              name="confirmarSenha"
              placeholder="Repita a senha"
              value={form.confirmarSenha}
              onChange={handleChange}
            />
          </div>

          <button className="btn-primary" type="submit" disabled={loading}>
            <FiUserPlus style={{ marginRight: 6 }} />
            {loading ? 'Cadastrando...' : 'Cadastrar'}
          </button>
        </form>

        <div className="auth-footer">
          Já tem uma conta? <Link to="/login">Fazer login</Link>
        </div>
      </div>
    </div>
  );
}
