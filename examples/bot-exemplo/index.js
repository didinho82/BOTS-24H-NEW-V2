// Bot de exemplo — apenas imprime uma mensagem a cada 30 segundos.
// Use para testar o painel + runner.
console.log("Bot de exemplo iniciado!");

setInterval(() => {
  console.log(`Estou vivo! ${new Date().toISOString()}`);
}, 30_000);
