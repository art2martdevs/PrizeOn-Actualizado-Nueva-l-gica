import { Request, Response } from 'express';
import crypto from 'crypto';

// En producción, usa Redis o base de datos para almacenar nonces
const nonceStore = new Map<string, { expires: number }>();

export async function generateNonce(req: Request, res: Response) {
  try {
    // Generar nonce aleatorio
    const nonce = crypto.randomBytes(32).toString('hex');
    
    // Almacenar con expiración de 5 minutos
    nonceStore.set(nonce, {
      expires: Date.now() + 5 * 60 * 1000
    });

    console.log('🔑 Nonce generado:', nonce);

    return res.json({ nonce });
  } catch (error) {
    console.error('Error generando nonce:', error);
    return res.status(500).json({ error: 'Error generando nonce' });
  }
}

// Función helper para validar nonce
export function validateNonce(nonce: string): boolean {
  const stored = nonceStore.get(nonce);
  
  if (!stored) {
    return false;
  }

  if (Date.now() > stored.expires) {
    nonceStore.delete(nonce);
    return false;
  }

  // Eliminar después de usar (one-time use)
  nonceStore.delete(nonce);
  return true;
}
