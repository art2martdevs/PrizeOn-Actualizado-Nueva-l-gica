import React, { useEffect } from 'react';
import { useGame } from '../context/GameContext';
import { useWorldID } from '../hooks/useWorldID';
import { verifyProof } from '../utils/verification';

interface HomeProps {
  onVerified: () => void;
}

const Home: React.FC<HomeProps> = ({ onVerified }) => {
  const { initUserSession } = useGame();
  const { verify, isVerifying, error, clearError } = useWorldID('prizeonentry');

  // 🔧 MODO DE DESARROLLO
  const isDevelopmentMode = import.meta.env.VITE_DEV_MODE === 'true';

  useEffect(() => {
    return () => clearError();
  }, [clearError]);

  const handleVerify = async () => {
    clearError();

    // 🔧 Si estamos en modo desarrollo, simular verificación exitosa
    if (isDevelopmentMode) {
      console.log('🛠️ MODO DESARROLLO: Simulando verificación exitosa');
      
      // Simular delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Generar nullifier simulado
      const simulatedNullifier = `dev_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      console.log('✅ Verificación simulada exitosa:', simulatedNullifier);
      initUserSession(simulatedNullifier);
      onVerified();
      return;
    }

    // Verificación real en producción
    const result = await verify();

    if (!result) {
      return;
    }

    const { verified, error: verifyError } = await verifyProof(
      result,
      'prizeonentry'
    );

    if (!verified) {
      console.error('❌ Proof no válido:', verifyError);
      return;
    }

    console.log('✅ Usuario verificado correctamente');
    initUserSession(result.nullifier_hash);
    onVerified();
  };

  return (
    <div className="home-container">
      <div className="home-hero">
        <h1 className="home-title">🎯 PrizeOn</h1>
        <p className="home-subtitle">
          Demuestra tu conocimiento y gana premios en Worldcoin
        </p>
      </div>

      <div className="home-features">
        <div className="feature-card">
          <span className="feature-icon">🎯</span>
          <h3>Concursos de Habilidad</h3>
          <p>Responde preguntas y compite por premios</p>
        </div>

        <div className="feature-card">
          <span className="feature-icon">💰</span>
          <h3>Premios en WLD</h3>
          <p>Gana hasta 1,500 WLD</p>
        </div>

        <div className="feature-card">
          <span className="feature-icon">🎁</span>
          <h3>Tickets Gratuitos</h3>
          <p>Participa sin costo si no ganas</p>
        </div>
      </div>

      <div className="home-cta">
        <button 
          className="btn-primary btn-large"
          onClick={handleVerify}
          disabled={isVerifying}
        >
          {isVerifying ? (
            <>
              <span className="spinner"></span>
              Verificando...
            </>
          ) : (
            <>🌍 {isDevelopmentMode ? 'Continuar (Modo Dev)' : 'Verificar con World ID'}</>
          )}
        </button>
        
        {error && (
          <div className="error-message">
            <span className="error-icon">⚠️</span>
            {error}
          </div>
        )}
        
        <p className="home-disclaimer">
          🔒 Verificación única para prevenir bots y garantizar premios justos
        </p>
      </div>
    </div>
  );
};

export default Home;
