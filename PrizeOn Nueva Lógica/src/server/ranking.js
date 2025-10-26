const express = require('express');
const app = express();
const PORT = process.env.PORT || 5000;

// Simulación: ranking mock por concurso (puedes reemplazar por base de datos/contrato real)
const rankings = {
  cg: [
    { userNullifier: '0xA12B34C', score: 3, timeUsedMs: 10981, bonusAnswered: false },
    { userNullifier: '0xF9D21E0', score: 2, timeUsedMs: 19321, bonusAnswered: true },
    { userNullifier: '0x45E8B92', score: 1, timeUsedMs: 14000, bonusAnswered: false }
  ],
  mcp: [
    { userNullifier: '0x804C2DE', score: 4, timeUsedMs: 11654, bonusAnswered: false },
    { userNullifier: '0x12AECC5', score: 3, timeUsedMs: 14984, bonusAnswered: false }
  ],
  anime: [
    { userNullifier: '0xFA721A0', score: 3, timeUsedMs: 11121, bonusAnswered: true }
  ],
  cine: [
    { userNullifier: '0x32AC201', score: 5, timeUsedMs: 13345, bonusAnswered: true }
  ]
};

// Endpoint: /api/ranking/:contestId
app.get('/api/ranking/:contestId', (req, res) => {
  const { contestId } = req.params;
  // Devuelve array si hay resultados, sino vacío
  res.json(rankings[contestId] || []);
});

app.listen(PORT, () => {
  console.log(`Ranking API corriendo en http://localhost:${PORT}`);
});
