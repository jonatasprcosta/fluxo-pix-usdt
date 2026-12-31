# Simulador de fluxo Pix para USDT

Projeto de estudo em Node.js que simula, sem dinheiro real, o caminho de um pagamento Pix até virar saldo em USDT e depois saque para uma carteira.

## Fluxo

Pix recebido por webhook -> ledger -> conversão simulada BRL/USDT -> saldo por cliente -> saque pendente -> confirmação do saque

## O que já funciona

- Webhook Pix com segredo no cabeçalho, lido do arquivo .env
- Idempotência: o mesmo Pix enviado duas vezes credita uma vez só
- Ledger em arquivo JSON, sem apagar histórico: saque é uma linha negativa, confirmação é uma nova linha
- Conversão simulada com taxa e cotação fixas de estudo
- Saldo separado por cliente, como subcontas: um cliente não saca o saldo do outro
- Proteção contra saldo insuficiente e saque duplicado
- Saque simulado para carteira, com status pendente, txid simulado e confirmação sem duplicar

## Como rodar

    npm install
    node --env-file=.env index.js

Crie um arquivo .env a partir do .env.example com a sua chave de teste.

## Rotas

- POST /webhook/pix - recebe o Pix simulado, exige o cabeçalho x-segredo
- GET /ledger - lista os lançamentos
- GET /saldo - saldo total em USDT
- GET /saldo/:cliente - saldo de um cliente
- POST /saque - saque simulado para carteira, status pendente
- POST /saque/confirmar - confirma o saque no ledger

## Segurança

- O segredo fica no .env, fora do código e fora do Git
- .env, node_modules e ledger.json estão no .gitignore

## Roadmap

- Conciliação: conferir entradas, saídas e saldo com diferença zero
- Assinatura HMAC no webhook
- Banco de dados no lugar do arquivo JSON
- Testes automatizados

## Aviso

Simulador educacional. Não movimenta dinheiro real, não é serviço financeiro e não deve ser usado em produção.
