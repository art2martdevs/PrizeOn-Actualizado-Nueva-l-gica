import { ISuccessResult } from '@worldcoin/minikit-js';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
const isDevelopmentMode = import.meta.env.VITE_DEV_MODE === 'true';

interface VerifyProofResponse {
  verified: boolean;
  error?: string;
}

/**
 * Verifica un proof de World ID en el backend
 */
export async function verifyProof(
  payload: ISuccessResult,
  action: string
): Promise<VerifyProofResponse> {
  // 🔧 En modo desarrollo, simular verificación exitosa
  if (isDevelopmentMode) {
    console.log('🛠️ MODO DESARROLLO: Simulando verificación de proof en backend');
    await new Promise(resolve => setTimeout(resolve, 800));
    return { verified: true };
  }

  try {
    console.log('📡 Verificando proof en backend...');

    const response = await fetch(`${API_URL}/api/verify`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        payload: {
          nullifier_hash: payload.nullifier_hash,
          merkle_root: payload.merkle_root,
          proof: payload.proof,
          verification_level: payload.verification_level,
        },
        action,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('❌ Error del servidor:', errorData);
      return { verified: false, error: errorData.error || 'Error del servidor' };
    }

    const data = await response.json();
    console.log('✅ Respuesta del servidor:', data);

    return { verified: data.verified === true };

  } catch (error) {
    console.error('❌ Error de red:', error);
    return { 
      verified: false, 
      error: 'Error de conexión con el servidor' 
    };
  }
}

/**
 * Obtiene un nonce del backend para Wallet Auth (SIWE)
 */
export async function getNonce(): Promise<string | null> {
  // 🔧 En modo desarrollo, generar nonce simulado
  if (isDevelopmentMode) {
    return `dev_nonce_${Date.now()}`;
  }

  try {
    const response = await fetch(`${API_URL}/api/nonce`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      console.error('Error obteniendo nonce');
      return null;
    }

    const data = await response.json();
    return data.nonce;

  } catch (error) {
    console.error('Error de red obteniendo nonce:', error);
    return null;
  }
}

/**
 * Completa el proceso de SIWE (Sign-In with Ethereum)
 */
export async function completeSIWE(
  payload: any,
  nonce: string
): Promise<{ success: boolean; token?: string }> {
  // 🔧 En modo desarrollo, simular éxito
  if (isDevelopmentMode) {
    return { 
      success: true, 
      token: `dev_token_${Date.now()}` 
    };
  }

  try {
    const response = await fetch(`${API_URL}/api/complete-siwe`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ payload, nonce }),
    });

    if (!response.ok) {
      return { success: false };
    }

    const data = await response.json();
    return { 
      success: true, 
      token: data.token
    };

  } catch (error) {
    console.error('Error completando SIWE:', error);
    return { success: false };
  }
}

/**
 * Valida un nullifier hash para prevenir reutilización
 */
export async function validateNullifier(
  nullifierHash: string
): Promise<boolean> {
  // 🔧 En modo desarrollo, siempre válido
  if (isDevelopmentMode) {
    return true;
  }

  try {
    const response = await fetch(`${API_URL}/api/validate-nullifier`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ nullifier_hash: nullifierHash }),
    });

    const data = await response.json();
    return data.valid === true;

  } catch (error) {
    console.error('Error validando nullifier:', error);
    return false;
  }
}
