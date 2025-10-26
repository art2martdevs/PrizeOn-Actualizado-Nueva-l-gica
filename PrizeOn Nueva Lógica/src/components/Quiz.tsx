import React, { useState, useEffect } from 'react';
import { Contest, Question } from '../types';
import { useGame } from '../context/GameContext';
import { getQuizQuestions } from '../data/questions';

interface QuizProps {
  contest: Contest;
  onComplete: () => void;
}

const INITIAL_SECONDS = 30;

const Quiz: React.FC<QuizProps> = ({ contest, onComplete }) => {
  const { updateQuizResults, setPrize } = useGame();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [timeRemaining, setTimeRemaining] = useState(INITIAL_SECONDS);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [bonusAnswered, setBonusAnswered] = useState(false);

  // Cargar preguntas del concurso
  useEffect(() => {
    setIsLoading(true);
    setStartTime(new Date());
    const loadQuestions = async () => {
      await new Promise(resolve => setTimeout(resolve, 500));
      const loadedQuestions = getQuizQuestions(contest.id, contest.totalQuestions);
      setQuestions(loadedQuestions);
      setIsLoading(false);
    };
    loadQuestions();
  }, [contest]);

  // Timer para cada pregunta
  useEffect(() => {
    if (isLoading || showExplanation) return;
    if (timeRemaining === 0) {
      handleTimeOut();
      return;
    }
    const timer = setInterval(() => {
      setTimeRemaining(prev => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [timeRemaining, isLoading, showExplanation]);

  const handleTimeOut = () => {
    if (!showExplanation) {
      handleSubmitAnswer();
    }
  };

  const handleAnswerSelect = (answer: string) => {
    if (!showExplanation) {
      setSelectedAnswer(answer);
    }
  };

  // Enviar respuesta, mostrar explicación
  const handleSubmitAnswer = () => {
    if (!selectedAnswer && timeRemaining > 0) return;
    const currentQuestion = questions[currentQuestionIndex];
    const isCorrect = selectedAnswer === currentQuestion.correctAnswer;

    // Bonus: responder correctamente y en menos de 5 segundos
    if (isCorrect && timeRemaining >= INITIAL_SECONDS - 5) {
      setBonusAnswered(true);
    }
    if (isCorrect) {
      setCorrectAnswers(prev => prev + 1);
    }
    setShowExplanation(true);
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedAnswer(null);
      setShowExplanation(false);
      setTimeRemaining(INITIAL_SECONDS);
    } else {
      handleQuizComplete();
    }
  };

  // Finalizar quiz, calcular resultado y premio
  const handleQuizComplete = () => {
    const finalCorrect =
      selectedAnswer === questions[currentQuestionIndex].correctAnswer
        ? correctAnswers + 1
        : correctAnswers;
    const finishedTime = startTime ? new Date().getTime() - startTime.getTime() : 0;
    const percentage = (finalCorrect / questions.length) * 100;
    const prize = percentage >= 70 ? contest.prize : 0;
    updateQuizResults(finalCorrect, questions.length, finishedTime, bonusAnswered);
    setPrize(prize);
    onComplete();
  };

  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="spinner-large"></div>
        <p>Preparando quiz...</p>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="error-fallback-container">
        <div className="error-fallback-content">
          <span className="error-fallback-icon">⚠️</span>
          <h1>Error al cargar preguntas</h1>
          <p>No se pudieron cargar las preguntas del concurso.</p>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  return (
    <div className="quiz-container">
      <div className="quiz-header">
        <div className="quiz-progress-info">
          <span className="question-counter">
            Pregunta {currentQuestionIndex + 1} de {questions.length}
          </span>
          <span className="quiz-timer">⏱️ {timeRemaining}s</span>
        </div>
        <div className="quiz-progress-bar">
          <div
            className="quiz-progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
      <div className="quiz-content">
        <div className="quiz-question-card">
          <h2 className="quiz-question">{currentQuestion.question}</h2>
          <div className="quiz-options">
            {currentQuestion.options.map((option, index) => {
              const isSelected = selectedAnswer === option;
              const isCorrect = option === currentQuestion.correctAnswer;
              const showCorrect = showExplanation && isCorrect;
              const showIncorrect = showExplanation && isSelected && !isCorrect;
              return (
                <button
                  key={index}
                  className={`quiz-option ${isSelected ? 'selected' : ''} ${showCorrect ? 'correct' : ''} ${showIncorrect ? 'incorrect' : ''}`}
                  onClick={() => handleAnswerSelect(option)}
                  disabled={showExplanation}
                >
                  <span className="option-letter">{String.fromCharCode(65 + index)}</span>
                  <span className="option-text">{option}</span>
                  {showCorrect && <span className="option-icon">✓</span>}
                  {showIncorrect && <span className="option-icon">✗</span>}
                </button>
              );
            })}
          </div>
          {showExplanation && (
            <div className="quiz-explanation">
              <div className="explanation-header">
                {selectedAnswer === currentQuestion.correctAnswer ? (
                  <>
                    <span className="explanation-icon correct">✓</span>
                    <span className="explanation-title">¡Correcto!</span>
                  </>
                ) : (
                  <>
                    <span className="explanation-icon incorrect">✗</span>
                    <span className="explanation-title">Incorrecto</span>
                  </>
                )}
              </div>
              <p className="explanation-text">{currentQuestion.explanation}</p>
            </div>
          )}
        </div>
      </div>
      <div className="quiz-actions">
        {!showExplanation ? (
          <button
            className="btn-primary btn-large"
            onClick={handleSubmitAnswer}
            disabled={!selectedAnswer && timeRemaining > 0}
          >
            {timeRemaining === 0 ? 'Continuar' : 'Confirmar Respuesta'}
          </button>
        ) : (
          <button
            className="btn-primary btn-large"
            onClick={handleNextQuestion}
          >
            {currentQuestionIndex < questions.length - 1 ? 'Siguiente Pregunta →' : 'Ver Resultados 🏆'}
          </button>
        )}
      </div>
      <div className="quiz-score">
        <span>Correctas: {correctAnswers}/{currentQuestionIndex + (showExplanation ? 1 : 0)}</span>
      </div>
    </div>
  );
};

export default Quiz;
