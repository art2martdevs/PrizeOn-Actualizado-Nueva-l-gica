import React from 'react';
import { useGame } from '../context/GameContext';
import RankingTable from './RankingTable';
import { QuizResult } from '../types';

interface ResultsProps {
  onBackToHome: () => void;
  rankingResults?: QuizResult[]; // Array de resultados globales para tabla (opcional)
  prize: number;
  onRetry?: () => void; // Callback de reintento
}

const Results: React.FC<ResultsProps> = ({
  onBackToHome,
  rankingResults = [],
  prize,
  onRetry,
}) => {
  const { correctAnswers, totalQuestions, prizeWon } = useGame();
  const percentage = (correctAnswers / totalQuestions) * 100;
  const passed = percentage >= 70;

  // Mensajes para resultado individual
  const getResultMessage = () => {
    if (percentage >= 90) return '¡Excelente! 🎉';
    if (percentage >= 80) return '¡Muy bien! 👏';
    if (percentage >= 70) return '¡Buen trabajo! 👍';
    return 'Sigue intentando 💪';
  };

  const getResultEmoji = () => {
    if (percentage >= 90) return '🏆';
    if (percentage >= 80) return '🥈';
    if (percentage >= 70) return '🥉';
    return '📚';
  };

  return (
    <div className="results-container">
      <div className="results-content">
        <div className="results-icon-large">{getResultEmoji()}</div>
        <h1 className="results-title">{getResultMessage()}</h1>
        <div className="results-stats-card">
          <div className="results-stat-main">
            <span className="stat-value-large">{correctAnswers}</span>
            <span className="stat-label">de {totalQuestions} correctas</span>
          </div>
          <div className="results-percentage">
            <svg className="percentage-ring" width="120" height="120">
              <circle
                cx="60"
                cy="60"
                r="50"
                fill="none"
                stroke="#e5e7eb"
                strokeWidth="8"
              />
              <circle
                cx="60"
                cy="60"
                r="50"
                fill="none"
                stroke={passed ? '#10b981' : '#ef4444'}
                strokeWidth="8"
                strokeDasharray={`${percentage * 3.14} 314`}
                strokeLinecap="round"
                transform="rotate(-90 60 60)"
              />
            </svg>
            <div className="percentage-text">
              <span className="percentage-value">{percentage.toFixed(0)}%</span>
            </div>
          </div>
        </div>
        {passed ? (
          <div className="results-prize-card">
            <div className="prize-badge">
              <span className="prize-icon">💰</span>
              <div className="prize-content">
                <span className="prize-label">Has ganado</span>
                <span className="prize-amount">{prizeWon} WLD</span>
              </div>
            </div>
            <p className="prize-message">
              ¡Felicitaciones! Tu premio será enviado a tu wallet de World App.
            </p>
          </div>
        ) : (
          <div className="results-ticket-card">
            <div className="ticket-badge">
              <span className="ticket-icon">🎫</span>
              <div className="ticket-content">
                <span className="ticket-label">Ticket gratuito</span>
                <span className="ticket-message">Intenta nuevamente sin costo</span>
              </div>
            </div>
            <p className="ticket-info">
              Necesitas al menos 70% de respuestas correctas para ganar el premio.
            </p>
            {/* Botón de reintento solo si hay un callback y no ganó */}
            {typeof onRetry === 'function' && prizeWon === 0 && (
              <div className="results-actions">
                <button className="btn-secondary btn-large" onClick={onRetry}>
                  Reintentar el concurso (ticket gratuito)
                </button>
              </div>
            )}
          </div>
        )}
        <div className="results-details">
          <div className="detail-item">
            <span className="detail-icon">✓</span>
            <span className="detail-label">Correctas:</span>
            <span className="detail-value">{correctAnswers}</span>
          </div>
          <div className="detail-item">
            <span className="detail-icon">✗</span>
            <span className="detail-label">Incorrectas:</span>
            <span className="detail-value">{totalQuestions - correctAnswers}</span>
          </div>
          <div className="detail-item">
            <span className="detail-icon">📊</span>
            <span className="detail-label">Precisión:</span>
            <span className="detail-value">{percentage.toFixed(1)}%</span>
          </div>
        </div>
        {rankingResults.length > 0 && (
          <RankingTable results={rankingResults} prize={prize} />
        )}
        <div className="results-actions">
          <button
            className="btn-primary btn-large"
            onClick={onBackToHome}
          >
            Volver al inicio
          </button>
        </div>
      </div>
    </div>
  );
};

export default Results;
