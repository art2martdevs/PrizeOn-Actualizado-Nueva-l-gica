import express from 'express';
import cors from 'cors';
import { verifyProof } from './verify';
import { generateNonce } from './nonce';
import { completeSIWE } from './complete-siwe';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Routes
app.post('/api/verify', verifyProof);
app.post('/api/nonce', generateNonce);
app.post('/api/complete-siwe', completeSIWE);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});

export default app;
