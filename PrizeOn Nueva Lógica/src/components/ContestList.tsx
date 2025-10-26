import React, { useState, useEffect } from 'react'
import { Contest } from '../types'

interface ContestListProps {
  onSelectContest: (contest: Contest) => void;
}

const ContestList: React.FC<ContestListProps> = ({ onSelectContest }) => {
  const [contests, setContests] = useState<Contest[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Aquí deberías cargar realmente desde backend/contrato los concursos, esto es solo mock para mostrar estructura.
    const loadContests = async () => {
      setIsLoading(true);
      // Simulación de delay y 4 concursos activos, uno por tema
      await new Promise(resolve => setTimeout(resolve, 1000));
      const mockContests: Contest[] = [
        {
          id: 'cg',
          name: 'Conocimiento General',
          description: 'Demuestra tu cultura general y compite por premios.',
          category: 'Conocimiento General',
          prize: 777,
          totalQuestions: 3,
          maxParticipants: 30,
          participants: 12,
          endsAt: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000),
          image: '🌍',
          entryFee: ((777 / 30) * 1.2),
          joinedUsers: [],
          isActive: true
        },
        {
          id: 'mcp',
          name: 'Música y Cultura Pop',
          description: 'Pon a prueba tus conocimientos sobre música y entretenimiento.',
          category: 'Música y Cultura Pop',
          prize: 1000,
          totalQuestions: 5,
          maxParticipants: 30,
          participants: 25,
          endsAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
          image: '🎤',
          entryFee: ((1000 / 30) * 1.2),
          joinedUsers: [],
          isActive: true
        },
        {
          id: 'anime',
          name: 'Anime',
          description: 'Desafía tu memoria sobre el mundo del anime.',
          category: 'Anime',
          prize: 500,
          totalQuestions: 3,
          maxParticipants: 30,
          participants: 9,
          endsAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
          image: '🗾',
          entryFee: ((500 / 30) * 1.2),
          joinedUsers: [],
          isActive: true
        },
        {
          id: 'cine',
          name: 'Películas y Series',
          description: 'Pon a prueba cuánto sabes sobre cine y TV.',
          category: 'Películas y Series',
          prize: 1500,
          totalQuestions: 5,
          maxParticipants: 30,
          participants: 30,
          endsAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
          image: '🎬',
          entryFee: ((1500 / 30) * 1.2),
          joinedUsers: [],
          isActive: false
        }
      ];
      setContests(mockContests);
      setIsLoading(false);
    };
    loadContests();
  }, []);

  // Filtrado de categoría si quieres mantener tabs por tema
  const categories = ['all', ...Array.from(new Set(contests.map(c => c.category)))];
  const filteredContests = selectedCategory === 'all'
    ? contests
    : contests.filter(c => c.category === selectedCategory);

  const formatTimeRemaining = (date: Date) => {
    const now = new Date();
    const diff = date.getTime() - now.getTime();
    const days = Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)));
    const hours = Math.max(0, Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)));
    if (days > 0) return `${days}d ${hours}h`;
    return `${hours}h`;
  };

  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="spinner-large"></div>
        <p>Cargando concursos...</p>
      </div>
    );
  }

  return (
    <div className="contest-list-container">
      <div className="contest-list-header">
        <h1>Concursos Disponibles</h1>
        <p className="contest-list-subtitle">Elige un concurso y demuestra tus conocimientos</p>
      </div>
      <div className="category-filter">
        {categories.map(category => (
          <button
            key={category}
            className={`category-btn ${selectedCategory === category ? 'active' : ''}`}
            onClick={() => setSelectedCategory(category)}
          >
            {category === 'all' ? '🎯 Todos' : category}
          </button>
        ))}
      </div>
      <div className="contests-grid">
        {filteredContests.map(contest => (
          <div
            key={contest.id}
            className={`contest-card${contest.participants >= contest.maxParticipants ? ' contest-card-full' : ''}${!contest.isActive ? ' contest-card-inactive' : ''}`}
            onClick={() => contest.isActive && contest.participants < contest.maxParticipants && onSelectContest(contest)}
          >
            <div className="contest-card-header">
              <span className="contest-icon">{contest.image}</span>
            </div>
            <div className="contest-card-body">
              <h3 className="contest-title">{contest.name}</h3>
              <p className="contest-description">{contest.description}</p>
              <div className="contest-stats">
                <div className="stat-item">
                  <span className="stat-icon">💰</span>
                  <span className="stat-label">Premio</span>
                  <span className="stat-value">{contest.prize} WLD</span>
                </div>
                <div className="stat-item">
                  <span className="stat-icon">📝</span>
                  <span className="stat-label">Preguntas</span>
                  <span className="stat-value">{contest.totalQuestions}</span>
                </div>
                <div className="stat-item">
                  <span className="stat-icon">👥</span>
                  <span className="stat-label">Participantes</span>
                  <span className="stat-value">
                    {contest.participants}/{contest.maxParticipants}
                  </span>
                  {contest.participants < contest.maxParticipants && (
                    <span className="contest-slots">
                      (Faltan {contest.maxParticipants - contest.participants})
                    </span>
                  )}
                </div>
              </div>
            </div>
            <div className="contest-card-footer">
              <div className="time-remaining">
                <span className="time-icon">⏰</span>
                <span className="time-text">
                  Termina en {formatTimeRemaining(contest.endsAt)}
                </span>
              </div>
              <div>
                <span className="ticket-label">Ticket:</span>
                <span className="ticket-value">
                  {contest.entryFee.toFixed(2)} WLD
                </span>
              </div>
              {!contest.isActive && (
                <div className="contest-inactive-overlay">Concurso cerrado</div>
              )}
              {contest.participants >= contest.maxParticipants && (
                <div className="contest-full-overlay">¡Concurso completo!</div>
              )}
            </div>
          </div>
        ))}
      </div>
      {filteredContests.length === 0 && (
        <div className="no-contests">
          <span className="no-contests-icon">🔍</span>
          <p>No hay concursos en esta categoría</p>
        </div>
      )}
    </div>
  );
};

export default ContestList;
