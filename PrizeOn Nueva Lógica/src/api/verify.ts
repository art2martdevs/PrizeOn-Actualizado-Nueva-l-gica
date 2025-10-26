import { Request, Response } from 'express';

const WORLDCOIN_APP_ID = process.env.WORLDCOIN_APP_ID || 'app_95f3ee74de8a4c23442ec4a6537bdb6d';

export async function verifyProof(req: Request, res: Response) {
  try {
    const { payload, action } = req.body;

    if (!payload || !action) {
      return res.status(400).json({ 
        verified: false, 
        error: 'Payload y action son requeridos' 
      });
    }

    console.log('🔍 Verificando proof con Worldcoin...');

    const verifyRes = await fetch(
      `https://developer.worldcoin.org/api/v2/verify/${WORLDCOIN_APP_ID}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          nullifier_hash: payload.nullifier_hash,
          merkle_root: payload.merkle_root,
          proof: payload.proof,
          verification_level: payload.verification_level,
          action: action,
        }),
      }
    );

    const verifyData = await verifyRes.json();

    if (verifyRes.ok && verifyData.success) {
      console.log('✅ Proof verificado correctamente');

      // TODO: Guardar nullifier_hash en base de datos para prevenir reutilización
      // await db.nullifiers.create({ 
      //   nullifier_hash: payload.nullifier_hash,
      //   action: action,
      //   created_at: new Date()
      // });

      return res.json({ verified: true });
    } else {
      console.error('❌ Proof inválido:', verifyData);
      return res.status(400).json({ 
        verified: false, 
        error: verifyData.detail || 'Proof inválido' 
      });
    }
  } catch (error) {
    console.error('❌ Error verificando proof:', error);
    return res.status(500).json({ 
      verified: false, 
      error: 'Error interno del servidor' 
    });
  }
}
