import { useState, useCallback } from 'react';
import { 
  MiniKit, 
  PayCommandInput, 
  Tokens,
  WalletAuthInput,
  SendTransactionInput
} from '@worldcoin/minikit-js';

interface UseWalletReturn {
  // Wallet Auth (SIWE)
  authenticate: (nonce: string) => Promise<string | null>;
  isAuthenticating: boolean;
  
  // Payment
  sendPayment: (to: string, amount: string, description?: string) => Promise<string | null>;
  isSendingPayment: boolean;
  
  // Transaction
  sendTransaction: (to: string, value: string) => Promise<string | null>;
  isSendingTransaction: boolean;
  
  // Errors
  error: string | null;
  clearError: () => void;
}

export function useWallet(): UseWalletReturn {
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [isSendingPayment, setIsSendingPayment] = useState(false);
  const [isSendingTransaction, setIsSendingTransaction] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Wallet Auth (SIWE - Sign-In with Ethereum)
  const authenticate = useCallback(async (nonce: string): Promise<string | null> => {
    if (!MiniKit.isInstalled()) {
      setError('World App no detectado');
      return null;
    }

    setIsAuthenticating(true);
    setError(null);

    try {
      const authPayload: WalletAuthInput = {
        nonce,
        statement: 'Iniciar sesión en PrizeOn',
        expiration_time: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 días
        not_before: new Date(),
      };

      const { finalPayload } = await MiniKit.commandsAsync.walletAuth(authPayload);

      if (finalPayload.status === 'error') {
        console.error('Error en autenticación:', finalPayload);
        setError('Autenticación fallida');
        return null;
      }

      // Retornar la dirección del wallet
      return finalPayload.address || null;

    } catch (err) {
      console.error('Error durante autenticación:', err);
      setError('Error inesperado durante autenticación');
      return null;
    } finally {
      setIsAuthenticating(false);
    }
  }, []);

  // Send Payment (usando Pay Command)
  const sendPayment = useCallback(async (
    to: string, 
    amount: string, 
    description: string = 'Premio PrizeOn'
  ): Promise<string | null> => {
    if (!MiniKit.isInstalled()) {
      setError('World App no detectado');
      return null;
    }

    setIsSendingPayment(true);
    setError(null);

    try {
      const payPayload: PayCommandInput = {
        reference: `prize-${Date.now()}`,
        to,
        tokens: [
          {
            symbol: Tokens.WLD,
            token_amount: amount,
          },
        ],
        description,
      };

      console.log('💰 Enviando pago:', payPayload);

      const { finalPayload } = await MiniKit.commandsAsync.pay(payPayload);

      if (finalPayload.status === 'error') {
        console.error('Error en pago:', finalPayload);
        setError('Pago fallido');
        return null;
      }

      console.log('✅ Pago exitoso');
      return finalPayload.transaction_id || null;

    } catch (err) {
      console.error('Error durante pago:', err);
      setError('Error inesperado durante pago');
      return null;
    } finally {
      setIsSendingPayment(false);
    }
  }, []);

  // Send Transaction (transacción personalizada)
  const sendTransaction = useCallback(async (
    to: string,
    value: string
  ): Promise<string | null> => {
    if (!MiniKit.isInstalled()) {
      setError('World App no detectado');
      return null;
    }

    setIsSendingTransaction(true);
    setError(null);

    try {
      const txPayload: SendTransactionInput = {
        transaction: [
          {
            address: to,
            abi: [],
            functionName: 'transfer',
            args: [value],
          },
        ],
      };

      const { finalPayload } = await MiniKit.commandsAsync.sendTransaction(txPayload);

      if (finalPayload.status === 'error') {
        console.error('Error en transacción:', finalPayload);
        setError('Transacción fallida');
        return null;
      }

      console.log('✅ Transacción exitosa');
      return finalPayload.transaction_id || null;

    } catch (err) {
      console.error('Error durante transacción:', err);
      setError('Error inesperado durante transacción');
      return null;
    } finally {
      setIsSendingTransaction(false);
    }
  }, []);

  return {
    authenticate,
    isAuthenticating,
    sendPayment,
    isSendingPayment,
    sendTransaction,
    isSendingTransaction,
    error,
    clearError,
  };
}
