const express = require('express');
const fs = require('fs');
const app = express();
app.use(express.json());
const SEGREDO = process.env.SEGREDO_WEBHOOK;

let ledger = [];
try { ledger = JSON.parse(fs.readFileSync('ledger.json')); } catch {}

function saldoAtual(cliente) {
  return ledger
    .filter(x => !cliente || x.cliente == cliente)
    .reduce((s, x) => s + x.usdt, 0);
}

app.post('/saque/confirmar', (req, res) => {
  const { id } = req.body;
  const saque = ledger.find(x => x.id == id && x.tipo == 'saque');
  if (!saque) return res.status(404).json({ ok: false, motivo: 'saque nao encontrado' });
  if (ledger.find(x => x.tipo == 'confirmacao_saque' && x.ref == id)) {
    return res.json({ ok: false, motivo: 'ja confirmado' });
  }
  ledger.push({ id: 'conf-' + id, ref: id, cliente: saque.cliente, tipo: 'confirmacao_saque', usdt: 0, status: 'confirmado', txid: saque.txid, data: new Date() });
  fs.writeFileSync('ledger.json', JSON.stringify(ledger, null, 2));
  res.json({ ok: true, id, status: 'confirmado', txid: saque.txid });
});

app.get('/ledger', (req, res) => res.json(ledger));

app.get('/saldo', (req, res) => res.json({ saldo: +saldoAtual().toFixed(2) }));

app.get('/saldo/:cliente', (req, res) => {
  res.json({ cliente: req.params.cliente, saldo: +saldoAtual(req.params.cliente).toFixed(2) });
});

app.post('/saque', (req, res) => {
  const { id, usdt, cliente, carteira } = req.body;
  if (!carteira) return res.status(400).json({ ok: false, motivo: 'carteira obrigatoria' });
  if (ledger.find(x => x.id == id)) return res.json({ ok: false, motivo: 'duplicado' });
  const saldo = saldoAtual(cliente);
  if (usdt > saldo) return res.json({ ok: false, motivo: 'saldo insuficiente', cliente, saldo });
  const txid = 'sim-' + id;
  ledger.push({ id, cliente, tipo: 'saque', usdt: -usdt, carteira, status: 'pendente', txid, data: new Date() });
  fs.writeFileSync('ledger.json', JSON.stringify(ledger, null, 2));
  res.json({ ok: true, cliente, sacado: usdt, carteira, status: 'pendente', txid, saldo: +(saldo - usdt).toFixed(2) });
});

app.listen(3000, () => console.log('rodando 3000'));