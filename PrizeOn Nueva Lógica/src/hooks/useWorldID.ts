import { useState, useCallback } from 'react';
import { 
  MiniKit, 
  VerifyCommandInput, 
  VerificationLevel, 
  ISuccessResult 
} from '@worldcoin/minikit-js';

interface UseWorldIDReturn {
  verify: () => Promise<ISuccessResult | null>;
  isVerifying: boolean;
  error: string | null;
  clearError: () => void;
}

export function useWorldID(action: string = 'prizeonentry'): UseWorldIDReturn {
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const verify = useCallback(async (): Promise<ISuccessResult | null> => {
    if (!MiniKit.isInstalled()) {
      setError('⚠️ Esta app solo funciona dentro de World App');
      return null;
    }

    setIsVerifying(true);
    setError(null);

    try {
      const verifyPayload: VerifyCommandInput = {
        action,
        signal: '',
        verification_level: VerificationLevel.Orb,
      };

      console.log('🔍 Iniciando verificación con World ID...');

      const { finalPayload } = await MiniKit.commandsAsync.verify(verifyPayload);

      if (finalPayload.status === 'error') {
        console.error('❌ Error en verificación:', finalPayload);
        setError('Verificación fallida. Por favor intenta nuevamente.');
        return null;
      }

      console.log('✅ Verificación exitosa');
      return finalPayload as ISuccessResult;

    } catch (err) {
      console.error('❌ Error durante verificación:', err);
      setError('Error inesperado. Por favor intenta nuevamente.');
      return null;
    } finally {
      setIsVerifying(false);
    }
  }, [action]);

  return { verify, isVerifying, error, clearError };
}
