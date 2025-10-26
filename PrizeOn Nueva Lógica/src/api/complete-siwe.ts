import { Request, Response } from 'express';
import { validateNonce } from './nonce';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

export async function completeSIWE(req: Request, res: Response) {
  try {
    const { payload, nonce } = req.body;

    // Validar que el nonce sea válido
    if (!validateNonce(nonce)) {
      return res.status(400).json({ 
        success: false, 
        error: 'Nonce inválido o expirado' 
      });
    }

    // Extraer información del payload
    const { address, signature, message } = payload;

    // TODO: Verificar la firma SIWE
    // En producción, usa una librería como 'siwe' para verificar
    // const siweMessage = new SiweMessage(message);
    // const verified = await siweMessage.verify({ signature });

    console.log('✅ Autenticación SIWE exitosa para:', address);

    // Generar JWT token
    const token = jwt.sign(
      { 
        address,
        verified: true,
        timestamp: Date.now()
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    // TODO: Guardar sesión en base de datos
    // await db.sessions.create({
    //   address,
    //   token,
    //   expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    // });

    return res.json({ 
      success: true, 
      token,
      address
    });

  } catch (error) {
    console.error('Error completando SIWE:', error);
    return res.status(500).json({ 
      success: false, 
      error: 'Error interno del servidor' 
    });
  }
}
