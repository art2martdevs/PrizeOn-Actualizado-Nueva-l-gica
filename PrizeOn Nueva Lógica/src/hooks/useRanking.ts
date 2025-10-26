import { useEffect, useState } from 'react';
import { QuizResult } from '../types';

// Recibe contestId, consulta backend y devuelve resultados
export function useRanking(contestId: string) {
  const [rankingResults, setRankingResults] = useState<QuizResult[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchRanking = async () => {
      setIsLoading(true);
      const resp = await fetch(`/api/ranking/${contestId}`); // Ajusta la URL a tu backend/mock
      const data = await resp.json();
      setRankingResults(data);
      setIsLoading(false);
    };
    fetchRanking();
  }, [contestId]);

  return { rankingResults, isLoading };
}
