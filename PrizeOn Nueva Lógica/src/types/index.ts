export interface Contest {
  id: string;
  name: string;
  description: string;
  category: string; // Uno de los 4 nuevos temas
  prize: number; // 500, 777, 1000, 1500 WLD
  totalQuestions: number; // 3 o 5, según premio
  participants: number;
  maxParticipants: number; // Siempre 30
  endsAt: Date;
  image: string;
  entryFee: number;
  joinedUsers: string[];        // Para acumular nullifiers de inscriptos
  isActive: boolean;
}

export interface Question {
  id: string;
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface User {
  nullifierHash: string;
  walletAddress?: string;
  verifiedAt: Date;
  ticketsAvailable: number;
  contestAttempts: Record<string, number>; // Intentos por concurso
  contestsWon: string[]; // Concursos donde ya fue ganador (bloquea reintento)
}

export interface QuizResult {
  contestId: string;
  userNullifier: string;
  score: number;
  totalQuestions: number;
  timeUsedMs: number;
  isWinner: boolean;
  bonusAnswered?: boolean;
}

export type Theme = 'light' | 'dark';
export type VerificationStatus = 'idle' | 'verifying' | 'verified' | 'error';

export interface TicketRefund {
  contestId: string;
  userNullifier: string;
  refunded: boolean;
}
