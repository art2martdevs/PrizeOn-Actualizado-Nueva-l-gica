import React from 'react';
import { QuizResult } from '../types';

// Supón que rankingResults es un array de {user, score, timeUsedMs} alimentado desde back o smart contract
interface RankingTableProps {
  results: QuizResult[];
  prize: number;
}

const RankingTable: React.FC<RankingTableProps> = ({ results, prize }) => {
  if (!results || results.length === 0) return null;

  // Ordenar: primero por puntaje, después por menor tiempo (ms)
  const ranked = [...results].sort(
    (a, b) =>
      b.score - a.score || a.timeUsedMs - b.timeUsedMs // mayor puntaje, menor tiempo
  );

  // Determinar ganadores: todos con puntaje y tiempo idénticos = premio repartido
  const topScore = ranked[0]?.score || 0;
  const topTime = ranked[0]?.timeUsedMs || 0;
  const winners = ranked.filter(
    r => r.score === topScore && r.timeUsedMs === topTime
  );
  const winnerPrize = prize / (winners.length || 1);

  return (
    <div className="ranking-table-container">
      <h2>Clasificación Final</h2>
      <table className="ranking-table">
        <thead>
          <tr>
            <th>Puesto</th>
            <th>Usuario</th>
            <th>Puntaje</th>
            <th>Tiempo</th>
            <th>Premio</th>
          </tr>
        </thead>
        <tbody>
          {ranked.map((r, idx) => {
            const isWinner =
              r.score === topScore && r.timeUsedMs === topTime;
            return (
              <tr className={isWinner ? 'ranking-winner-row' : ''} key={r.userNullifier}>
                <td>{idx + 1}</td>
                <td>
                  {r.userNullifier.slice(0, 7)}...{r.userNullifier.slice(-5)}
                  {isWinner && <span> 🏅</span>}
                </td>
                <td>{r.score}</td>
                <td>{(r.timeUsedMs / 1000).toFixed(2)}s</td>
                <td>
                  {isWinner ? (
                    <span className="winner-prize">{winnerPrize.toFixed(2)} WLD</span>
                  ) : (
                    '-'
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {winners.length > 1 && (
        <div className="ranking-tie-message">
          <span>Empate: el premio se divide entre {winners.length} ganadores por puntaje y tiempo idénticos.</span>
        </div>
      )}
    </div>
  );
};

export default RankingTable;
