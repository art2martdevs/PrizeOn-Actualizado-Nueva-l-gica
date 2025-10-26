import React from 'react';

interface ErrorFallbackProps {
  error?: Error;
  resetError?: () => void;
}

const ErrorFallback: React.FC<ErrorFallbackProps> = ({ error, resetError }) => {
  return (
    <div className="error-fallback-container">
      <div className="error-fallback-content">
        <span className="error-fallback-icon">⚠️</span>
        <h1>Oops! Algo salió mal</h1>
        <p className="error-fallback-message">
          {error?.message || 'Ha ocurrido un error inesperado'}
        </p>
        
        {process.env.NODE_ENV === 'development' && error && (
          <details className="error-fallback-details">
            <summary>Detalles técnicos</summary>
            <pre>{error.stack}</pre>
          </details>
        )}

        <div className="error-fallback-actions">
          {resetError && (
            <button 
              className="btn-primary"
              onClick={resetError}
            >
              Intentar nuevamente
            </button>
          )}
          <button 
            className="btn-secondary"
            onClick={() => window.location.reload()}
          >
            Recargar página
          </button>
        </div>
      </div>
    </div>
  );
};

export default ErrorFallback;
