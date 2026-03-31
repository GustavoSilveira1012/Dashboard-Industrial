import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiLogOut, FiPlus, FiEdit2, FiTrash2, FiMonitor, FiCheck, FiX } from 'react-icons/fi';
import api from '../services/api';

export default function Machines() {
  const navigate = useNavigate();
  const [machines, setMachines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ nome: '', localizacao: '' });
  const [confirmingDeleteId, setConfirmingDeleteId] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (!storedUser || !localStorage.getItem('token')) {
      navigate('/login');
      return;
    }
    setUser(JSON.parse(storedUser));
  }, [navigate]);

  const fetchMachines = useCallback(async () => {
    try {
      const res = await api.get('/machines');
      setMachines(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchMachines(); }, [fetchMachines]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.nome) return alert('Preencha o nome');
    try {
      if (editingId) {
        await api.put(`/machines/${editingId}`, form);
      } else {
        await api.post('/machines', form);
      }
      setForm({ nome: '', localizacao: '' });
      setShowForm(false);
      setEditingId(null);
      fetchMachines();
    } catch (err) {
      alert(err.response?.data?.error || 'Erro ao salvar');
    }
  };

  const handleEdit = (machine) => {
    setForm({ nome: machine.nome, localizacao: machine.localizacao });
    setEditingId(machine.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/machines/${id}`);
      setConfirmingDeleteId(null);
      fetchMachines();
    } catch (err) {
      alert('Erro ao excluir');
    }
  };

  const cancelForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm({ nome: '', localizacao: '' });
  };

  return (
    <div className="dashboard-layout">
      <header className="dashboard-header">
        <div className="header-left">
          <div className="header-logo">🏭</div>
          <span className="header-title">Máquinas</span>
        </div>
        <div className="header-right">
          {user && (
            <div className="header-user">
              <div className="header-user-avatar">{user.nome?.charAt(0).toUpperCase()}</div>
              <span>{user.nome}</span>
            </div>
          )}
          <button className="btn-logout" onClick={handleLogout}>
            <FiLogOut size={14} /> Sair
          </button>
        </div>
      </header>

      <main className="dashboard-content">
        <div className="simple-header">
          <h2>Gerenciar Máquinas</h2>
          <button className="btn-add" onClick={() => { setShowForm(true); setEditingId(null); setForm({ nome: '', localizacao: '' }); }}>
            <FiPlus /> Nova Máquina
          </button>
        </div>

        {showForm && (
          <form className="add-form" onSubmit={handleSubmit}>
            <input
              placeholder="Nome da máquina"
              value={form.nome}
              onChange={e => setForm({ ...form, nome: e.target.value })}
              required
            />
            <input
              placeholder="Localização"
              value={form.localizacao}
              onChange={e => setForm({ ...form, localizacao: e.target.value })}
            />
            <div className="add-form-buttons">
              <button type="submit" className="btn-save-sm">
                <FiCheck size={14} /> {editingId ? 'Salvar' : 'Criar'}
              </button>
              <button type="button" className="btn-cancel-sm" onClick={cancelForm}>
                <FiX size={14} /> Cancelar
              </button>
            </div>
          </form>
        )}

        {loading ? (
          <p style={{ textAlign: 'center', color: '#6b7185', padding: 40 }}>Carregando...</p>
        ) : machines.length === 0 ? (
          <div className="empty-box">
            <p>Nenhuma máquina cadastrada</p>
            <p>Clique em "Nova Máquina" para adicionar</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="sensor-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nome</th>
                  <th>Localização</th>
                  <th>Estado</th>
                  <th>Trava</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {machines.map(m => (
                  <tr key={m.id}>
                    <td>#{m.id}</td>
                    <td><strong>{m.nome}</strong></td>
                    <td>{m.localizacao || '—'}</td>
                    <td>
                      <span className={`status-badge ${m.estado === 'LIGADO' ? 'ativo' : 'desativado'}`}>
                        {m.estado}
                      </span>
                    </td>
                    <td>
                      <span className={`status-badge ${m.trava === 'LIBERADO' ? 'ativo' : 'desativado'}`}>
                        {m.trava}
                      </span>
                    </td>
                    <td>
                      <div className="action-btns">
                        <button className="btn-action blue" onClick={() => navigate(`/dashboard/${m.id}`)} title="Dashboard">
                          <FiMonitor />
                        </button>
                        <button className="btn-action blue" onClick={() => handleEdit(m)} title="Editar">
                          <FiEdit2 />
                        </button>
                        {confirmingDeleteId === m.id ? (
                          <>
                            <button className="btn-action green" onClick={() => handleDelete(m.id)} title="Confirmar">
                              <FiCheck />
                            </button>
                            <button className="btn-action red" onClick={() => setConfirmingDeleteId(null)} title="Cancelar">
                              <FiX />
                            </button>
                          </>
                        ) : (
                          <button className="btn-action red" onClick={() => setConfirmingDeleteId(m.id)} title="Excluir">
                            <FiTrash2 />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
