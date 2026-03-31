import { useState } from 'react';
import { FiX } from 'react-icons/fi';

const TIPOS = [
  { value: 'temperatura', label: 'Temperatura' },
  { value: 'pressao', label: 'Pressão' },
  { value: 'velocidade', label: 'Velocidade (Leitura)' },
  { value: 'status_esp', label: 'Status ESP' },
  { value: 'trava', label: 'Trava (Ligar/Bloquear)' },
  { value: 'velocidade_escrita', label: 'Velocidade (Escrita/Projeção)' },
];

const UNIDADES = {
  temperatura: '°C',
  pressao: 'bar',
  velocidade: 'rpm',
  velocidade_escrita: 'rpm',
  status_esp: '—',
  trava: '—',
};

const MODOS = {
  temperatura: 'leitura',
  pressao: 'leitura',
  velocidade: 'leitura',
  status_esp: 'leitura',
  trava: 'escrita',
  velocidade_escrita: 'escrita',
};

export default function SensorModal({ sensor, onClose, onSave }) {
  const isEdit = !!sensor;

  const [form, setForm] = useState({
    nome: sensor?.nome || '',
    tipo: sensor?.tipo || 'temperatura',
    valor: sensor?.valor || '',
    unidade: sensor?.unidade || '°C',
    status: sensor?.status || 'ativo',
    localizacao: sensor?.localizacao || '',
    modo: sensor?.modo || 'leitura',
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === 'tipo') {
      setForm({
        ...form,
        tipo: value,
        unidade: UNIDADES[value] || '—',
        modo: MODOS[value] || 'leitura',
      });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSave(form);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{isEdit ? 'Editar Dispositivo' : 'Novo Dispositivo'}</h2>
          <button className="modal-close" onClick={onClose}>
            <FiX />
          </button>
        </div>

        <form className="modal-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="sensor-nome">Nome do Dispositivo</label>
            <input
              id="sensor-nome"
              type="text"
              name="nome"
              placeholder="Ex: Sensor Temperatura Forno 1"
              value={form.nome}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="sensor-tipo">Tipo / Sinal</label>
              <select id="sensor-tipo" name="tipo" value={form.tipo} onChange={handleChange}>
                {TIPOS.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="sensor-status">Status</label>
              <select id="sensor-status" name="status" value={form.status} onChange={handleChange}>
                <option value="ativo">Ativo</option>
                <option value="desativado">Desativado</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="sensor-valor">Valor</label>
              <input
                id="sensor-valor"
                type="text"
                name="valor"
                placeholder={form.tipo === 'trava' ? 'BLOQUEADO / DESBLOQUEADO' : form.tipo === 'status_esp' ? 'ON / OFF' : 'Ex: 85.5'}
                value={form.valor}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="sensor-unidade">Unidade</label>
              <input
                id="sensor-unidade"
                type="text"
                name="unidade"
                value={form.unidade}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="sensor-localizacao">Localização</label>
            <input
              id="sensor-localizacao"
              type="text"
              name="localizacao"
              placeholder="Ex: Linha de Produção A"
              value={form.localizacao}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Modo</label>
            <input
              type="text"
              value={form.modo === 'leitura' ? '📖 Leitura (Sensor)' : '✏️ Escrita (Atuador/Controle)'}
              disabled
              style={{ opacity: 0.7 }}
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-cancel" onClick={onClose}>Cancelar</button>
            <button type="submit" className="btn-save" disabled={loading}>
              {loading ? 'Salvando...' : isEdit ? 'Salvar Alterações' : 'Criar Dispositivo'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
