import { FiEdit2, FiTrash2, FiMapPin, FiToggleLeft, FiToggleRight } from 'react-icons/fi';

const TIPO_LABELS = {
  temperatura: 'Temperatura',
  pressao: 'Pressão',
  velocidade: 'Velocidade',
  velocidade_escrita: 'Vel. Escrita',
  status_esp: 'Status ESP',
  trava: 'Trava Digital',
};

const TIPO_ICONS = {
  temperatura: '🌡️',
  pressao: '🔵',
  velocidade: '⚡',
  velocidade_escrita: '🎛️',
  status_esp: '📡',
  trava: '🔒',
};

export default function SensorCard({ sensor, onEdit, onDelete, onToggleStatus }) {
  return (
    <div className={`sensor-card ${sensor.tipo}`}>
      <div className="sensor-card-top">
        <div className="sensor-card-info">
          <h3>{sensor.nome}</h3>
          <span className="sensor-card-tipo">
            {TIPO_ICONS[sensor.tipo] || '📊'} {TIPO_LABELS[sensor.tipo] || sensor.tipo}
          </span>
        </div>
        <span className={`sensor-card-status ${sensor.status}`}>
          {sensor.status}
        </span>
      </div>

      <span className={`sensor-card-modo ${sensor.modo}`}>
        {sensor.modo === 'leitura' ? '📖 Leitura' : '✏️ Escrita'}
      </span>

      <div className="sensor-card-valor">
        {sensor.valor}
        {sensor.unidade !== '—' && <span>{sensor.unidade}</span>}
      </div>

      <div className="sensor-card-location">
        <FiMapPin size={12} /> {sensor.localizacao}
      </div>

      <div className="sensor-card-actions">
        <button
          className="btn-icon toggle"
          onClick={() => onToggleStatus(sensor)}
          title={sensor.status === 'ativo' ? 'Desativar' : 'Ativar'}
        >
          {sensor.status === 'ativo' ? <FiToggleRight size={14} /> : <FiToggleLeft size={14} />}
          {sensor.status === 'ativo' ? 'Desativar' : 'Ativar'}
        </button>
        <button className="btn-icon edit" onClick={() => onEdit(sensor)} title="Editar">
          <FiEdit2 size={14} /> Editar
        </button>
        <button className="btn-icon delete" onClick={() => onDelete(sensor.id)} title="Excluir">
          <FiTrash2 size={14} />
        </button>
      </div>
    </div>
  );
}
