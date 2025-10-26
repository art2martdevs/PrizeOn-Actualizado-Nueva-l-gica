function AppContent() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('home');
  const [selectedContest, setSelectedContest] = useState<Contest | null>(null);
  const [isWorldAppEnv, setIsWorldAppEnv] = useState<boolean | null>(null);

  // 🔧 MODO DE DESARROLLO
  const isDevelopmentMode = import.meta.env.VITE_DEV_MODE === 'true';

  useEffect(() => {
    const checkEnvironment = () => {
      setTimeout(() => {
        if (isDevelopmentMode) {
          setIsWorldAppEnv(true);
          return;
        }
        if (MiniKit.isInstalled()) {
          setIsWorldAppEnv(true);
        } else {
          setIsWorldAppEnv(false);
        }
      }, 500);
    };
    checkEnvironment();
  }, [isDevelopmentMode]);

  if (isWorldAppEnv === null) {
    return (
      <div className="loading-container">
        <div className="spinner-large"></div>
        <p>Cargando PrizeOn...</p>
      </div>
    );
  }

  if (!isWorldAppEnv) {
    return (
      <div className="not-world-app-container">
        <div className="not-world-app-content">
          <h1>🌍 PrizeOn</h1>
          <div className="warning-box">
            <span className="warning-icon">⚠️</span>
            <p>Esta aplicación solo funciona dentro de <strong>World App</strong>.</p>
          </div>
          <p className="help-text">Para usar PrizeOn:</p>
          <ol className="help-steps">
            <li>Abre tu <strong>World App</strong></li>
            <li>Ve a la sección de <strong>Mini Apps</strong></li>
            <li>Busca y abre <strong>PrizeOn</strong></li>
          </ol>
        </div>
      </div>
    );
  }

  const handleVerified = () => setCurrentScreen('contests');
  const handleContestSelect = (contest: Contest) => {
    setSelectedContest(contest);
    setCurrentScreen('filter');
  };
  const handleStartQuiz = () => setCurrentScreen('quiz');
  const handleQuizComplete = () => setCurrentScreen('results');
  const handleBackToHome = () => {
    setCurrentScreen('home');
    setSelectedContest(null);
  };

  // --- NUEVO: Callback de reintento ---
  const handleRetryContest = () => {
    setCurrentScreen('quiz');
    // Si necesitas reiniciar puntaje/contexto aquí, llama a useGame().resetGame() o la función deseada del contexto
  };

  // --- BLOQUE CLAVE DE INTEGRACIÓN ---
  let content = null;
  if (currentScreen === 'home') {
    content = <Home onVerified={handleVerified} />;
  } else if (currentScreen === 'contests') {
    content = <ContestList onSelectContest={handleContestSelect} />;
  } else if (currentScreen === 'filter' && selectedContest) {
    content = <FilterQuestion contest={selectedContest} onContinue={handleStartQuiz} />;
  } else if (currentScreen === 'quiz' && selectedContest) {
    content = <Quiz contest={selectedContest} onComplete={handleQuizComplete} />;
  } else if (currentScreen === 'results' && selectedContest) {
    // Importante: hook useRanking y loading de ranking
    const { rankingResults, isLoading } = useRanking(selectedContest.id);
    const { prizeWon } = useGame();

    const canRetry = prizeWon === 0; // Solo si no ganó

    if (isLoading) {
      content = (
        <div className="loading-container">
          <div className="spinner-large"></div>
          <p>Cargando ranking...</p>
        </div>
      );
    } else {
      content = (
        <Results
          onBackToHome={handleBackToHome}
          rankingResults={rankingResults}
          prize={selectedContest.prize}
          onRetry={canRetry ? handleRetryContest : undefined}
        />
      );
    }
  }

  return (
    <div className="app">
      <ErrorBoundary>
        {isDevelopmentMode && (
          <div className="dev-mode-banner">
            🛠️ MODO DESARROLLO - La verificación de World App está desactivada
          </div>
        )}
        {content}
      </ErrorBoundary>
    </div>
  );
}
