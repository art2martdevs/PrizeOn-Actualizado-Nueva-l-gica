import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Contest } from '../types';

interface GameState {
  userNullifier: string | null;
  hasTicket: boolean;
  contestId: string | null;
  correctAnswers: number;
  totalQuestions: number;
  prizeWon: number;
  ticketUsed: Record<string, boolean>; // Un ticket por concurso (contestId)
  alreadyParticipated: Record<string, boolean>; // Solo 1 ticket por usuario por concurso
  timeUsedMs: number;
  bonusAnswered: boolean;
}

interface GameContextType extends GameState {
  initUserSession: (nullifier: string) => void;
  grantTicket: (contestId: string) => void;
  useTicket: (contestId: string) => boolean;
  setContest: (contestId: string) => void;
  setParticipation: (contestId: string, value: boolean) => void;
  updateQuizResults: (correct: number, total: number, timeUsed: number, bonusAnswered: boolean) => void;
  setPrize: (amount: number) => void;
  resetGame: () => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

const initialState: GameState = {
  userNullifier: null,
  hasTicket: false,
  contestId: null,
  correctAnswers: 0,
  totalQuestions: 0,
  prizeWon: 0,
  ticketUsed: {},
  alreadyParticipated: {},
  timeUsedMs: 0,
  bonusAnswered: false
};

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<GameState>(initialState);

  const initUserSession = (nullifier: string) => {
    setState(prev => ({
      ...prev,
      userNullifier: nullifier
    }));
  };

  const grantTicket = (contestId: string) => {
    setState(prev => ({
      ...prev,
      hasTicket: true,
      ticketUsed: { ...prev.ticketUsed, [contestId]: false }
    }));
  };

  // Usar ticket y bloquear más compras para ese concurso/usuario
  const useTicket = (contestId: string): boolean => {
    if (state.ticketUsed[contestId]) return false;
    setState(prev => ({
      ...prev,
      hasTicket: false,
      ticketUsed: { ...prev.ticketUsed, [contestId]: true },
      alreadyParticipated: { ...prev.alreadyParticipated, [contestId]: true }
    }));
    return true;
  };

  const setContest = (contestId: string) => {
    setState(prev => ({
      ...prev,
      contestId
    }));
  };

  const setParticipation = (contestId: string, value: boolean) => {
    setState(prev => ({
      ...prev,
      alreadyParticipated: { ...prev.alreadyParticipated, [contestId]: value }
    }));
  };

  const updateQuizResults = (correct: number, total: number, timeUsed: number, bonusAnswered = false) => {
    setState(prev => ({
      ...prev,
      correctAnswers: correct,
      totalQuestions: total,
      timeUsedMs: timeUsed,
      bonusAnswered
    }));
  };

  const setPrize = (amount: number) => {
    setState(prev => ({ ...prev, prizeWon: amount }));
  };

  const resetGame = () => {
    setState(initialState);
  };

  return (
    <GameContext.Provider
      value={{
        ...state,
        initUserSession,
        grantTicket,
        useTicket,
        setContest,
        setParticipation,
        updateQuizResults,
        setPrize,
        resetGame
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
}
