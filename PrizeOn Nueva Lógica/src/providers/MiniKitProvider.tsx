import { ReactNode, useEffect } from 'react';
import { MiniKit } from '@worldcoin/minikit-js';

export function MiniKitProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    // Instalar MiniKit cuando el componente monte
    MiniKit.install(import.meta.env.VITE_WORLDCOIN_APP_ID);
    
    console.log('✅ MiniKit instalado correctamente');
  }, []);

  return <>{children}</>;
}
