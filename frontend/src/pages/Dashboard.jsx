import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FiArrowLeft, FiPower, FiLock, FiUnlock, FiEdit2, FiCheck, FiX } from 'react-icons/fi';
import api from '../services/api';

export default function Dashboard() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [machine, setMachine] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editingVel, setEditingVel] = useState(false);
  const [newVelocidade, setNewVelocidade] = useState('');
  const [editingPressao, setEditingPressao] = useState(false);
  const [newPressao, setNewPressao] = useState('');
  const machineRef = useRef(null);

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/login');
    }
  }, [navigate]);

  const fetchMachine = useCallback(async () => {
    try {
      const res = await api.get(`/machines/${id}`);
      setMachine(res.data);
      machineRef.current = res.data;
    } catch (err) {
      console.error(err);
      alert('Máquina não encontrada');
      navigate('/machines');
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => { fetchMachine(); }, [fetchMachine]);

  // Atualizar temperatura a cada 5 segundos (simulação de sensor)
  useEffect(() => {
    const interval = setInterval(async () => {
      const current = machineRef.current;
      if (!current) return;

      // Simular variação de temperatura: ±2°C aleatório
      const variacao = (Math.random() - 0.5) * 4; // entre -2 e +2
      const novaTemp = Math.max(0, parseFloat((current.temperatura + variacao).toFixed(1)));

      try {
        const res = await api.put(`/machines/${id}`, { temperatura: novaTemp });
        setMachine(res.data);
        machineRef.current = res.data;
      } catch (err) {
        console.error('Erro ao atualizar temperatura:', err);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [id]);

  const updateField = async (field, value) => {
    try {
      const res = await api.put(`/machines/${id}`, { [field]: value });
      setMachine(res.data);
      machineRef.current = res.data;
    } catch (err) {
      alert('Erro ao atualizar');
    }
  };

  const toggleEstado = () => {
    updateField('estado', machine.estado === 'LIGADO' ? 'DESLIGADO' : 'LIGADO');
  };

  const toggleTrava = () => {
    updateField('trava', machine.trava === 'TRAVADO' ? 'LIBERADO' : 'TRAVADO');
  };

  const saveVelocidade = () => {
    const val = parseFloat(newVelocidade);
    if (isNaN(val)) return alert('Valor inválido');
    updateField('velocidade', val);
    setEditingVel(false);
  };

  const savePressao = () => {
    const val = parseFloat(newPressao);
    if (isNaN(val)) return alert('Valor inválido');
    updateField('pressao', val);
    setEditingPressao(false);
  };

  if (loading) return <div className="dashboard-layout"><p style={{ padding: 40, textAlign: 'center', color: '#6b7185' }}>Carregando...</p></div>;
  if (!machine) return null;

  return (
    <div className="dashboard-layout">
      <header className="dashboard-header">
        <div className="header-left">
          <button className="btn-back" onClick={() => navigate('/machines')}>
            <FiArrowLeft size={16} />
          </button>
          <div className="header-logo">🏭</div>
          <span className="header-title">{machine.nome}</span>
          <span className="header-sub">{machine.localizacao}</span>
        </div>
        <div className="header-right">
          <span className={`status-badge ${machine.estado === 'LIGADO' ? 'ativo' : 'desativado'}`}>
            {machine.estado}
          </span>
        </div>
      </header>

      <main className="dashboard-content">
        <div className="dash-grid">
          {/* Temperatura — atualiza automaticamente a cada 5s */}
          <div className="dash-card">
            <div className="dash-card-label">🌡️ Temperatura <span className="auto-tag">● auto</span></div>
            <div className="dash-card-value">{machine.temperatura}<span>°C</span></div>
          </div>

          {/* Pressão — editável */}
          <div className="dash-card">
            <div className="dash-card-label">🔵 Pressão</div>
            {editingPressao ? (
              <div className="dash-edit-row">
                <input
                  type="number"
                  step="0.1"
                  className="dash-input"
                  value={newPressao}
                  onChange={e => setNewPressao(e.target.value)}
                  autoFocus
                />
                <span style={{ color: '#9ba1b0', fontSize: 14 }}>bar</span>
                <button className="btn-action green" onClick={savePressao}><FiCheck /></button>
                <button className="btn-action red" onClick={() => setEditingPressao(false)}><FiX /></button>
              </div>
            ) : (
              <div className="dash-card-value">
                {machine.pressao}<span>bar</span>
                <button
                  className="btn-action blue dash-edit-btn"
                  onClick={() => { setEditingPressao(true); setNewPressao(String(machine.pressao)); }}
                  title="Editar pressão"
                >
                  <FiEdit2 size={12} />
                </button>
              </div>
            )}
          </div>

          {/* Velocidade — editável */}
          <div className="dash-card">
            <div className="dash-card-label">⚡ Velocidade</div>
            {editingVel ? (
              <div className="dash-edit-row">
                <input
                  type="number"
                  className="dash-input"
                  value={newVelocidade}
                  onChange={e => setNewVelocidade(e.target.value)}
                  autoFocus
                />
                <span style={{ color: '#9ba1b0', fontSize: 14 }}>rpm</span>
                <button className="btn-action green" onClick={saveVelocidade}><FiCheck /></button>
                <button className="btn-action red" onClick={() => setEditingVel(false)}><FiX /></button>
              </div>
            ) : (
              <div className="dash-card-value">
                {machine.velocidade}<span>rpm</span>
                <button
                  className="btn-action blue dash-edit-btn"
                  onClick={() => { setEditingVel(true); setNewVelocidade(String(machine.velocidade)); }}
                  title="Editar velocidade"
                >
                  <FiEdit2 size={12} />
                </button>
              </div>
            )}
          </div>

          {/* Estado */}
          <div className="dash-card">
            <div className="dash-card-label">⏻ Estado</div>
            <div className="dash-card-value">
              <span className={machine.estado === 'LIGADO' ? 'text-green' : 'text-red'}>
                {machine.estado}
              </span>
            </div>
            <button
              className={`dash-btn ${machine.estado === 'LIGADO' ? 'dash-btn-red' : 'dash-btn-green'}`}
              onClick={toggleEstado}
            >
              <FiPower size={14} />
              {machine.estado === 'LIGADO' ? 'Desligar' : 'Ligar'}
            </button>
          </div>

          {/* Trava */}
          <div className="dash-card">
            <div className="dash-card-label">🔒 Trava</div>
            <div className="dash-card-value">
              <span className={machine.trava === 'LIBERADO' ? 'text-green' : 'text-red'}>
                {machine.trava}
              </span>
            </div>
            <button
              className={`dash-btn ${machine.trava === 'LIBERADO' ? 'dash-btn-red' : 'dash-btn-green'}`}
              onClick={toggleTrava}
            >
              {machine.trava === 'LIBERADO' ? <FiLock size={14} /> : <FiUnlock size={14} />}
              {machine.trava === 'LIBERADO' ? 'Travar' : 'Liberar'}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
