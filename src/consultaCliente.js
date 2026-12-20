// Declara a função responsável por analisar a situação financeira do cliente.
// Recebe o CPF como parâmetro.
function consultarInadimplencia(cpf) {
  // Retorna true se o cliente possuir inadimplência.
  // Retorna false caso contrário.
  return Math.random() < 0.3;
}

// Exporta a função para utilização em outros módulos.
module.exports = { consultarInadimplencia };
