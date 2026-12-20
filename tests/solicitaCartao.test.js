// ==========================================
// IDENTIFICAÇÃO DO GRUPO
// ==========================================

// Informe o número do grupo:
const grupo = 'G#16';

// Informe os nomes completos dos integrantes:
const integrantes = [
  'Francisco Jeferson Simplicio de Sousa',
  'Ilma Rodrigues Vieira Azevedo',
  'Gyan Carlos Mateus De Oliveira',
  'Jose Nataniel Gomes Pereira',
  'Erislânio Jacó da Silva'
];

console.log(`Executando testes do ${grupo}`);
console.log(`Integrantes: ${integrantes.join(', ')}`);

jest.mock('../src/consultaCliente', () => ({
  consultarInadimplencia: jest.fn()
}));

const { consultarInadimplencia } = require('../src/consultaCliente');
const { solicitarCartao } = require('../src/solicitaCartao');

// ==========================================
// TESTES AUTOMATIZADOS
// ==========================================

describe('Validação da idade', () => {
  beforeEach(() => {
    consultarInadimplencia.mockReset();
  });

  test('deve lançar erro para idade inferior a 18 anos', () => {
    expect(() => solicitarCartao('Ana', 17, '11111111111', 6000)).toThrow(
      'Idade inválida'
    );
  });

  test('deve lançar erro para idade não inteira', () => {
    expect(() => solicitarCartao('Ana', 18.5, '11111111111', 6000)).toThrow(
      'Idade inválida'
    );
  });

  test.each([17, 17.5, 18.5])(
    'não deve consultar inadimplência para idade inválida %p',
    (idade) => {
      expect(() => solicitarCartao('Ana', idade, '11111111111', 6000)).toThrow(
        'Idade inválida'
      );
      expect(consultarInadimplencia).not.toHaveBeenCalled();
    }
  );

  test('deve permitir que uma solicitação com idade igual a 18 prossiga', () => {
    consultarInadimplencia.mockReturnValue(false);

    const resultado = solicitarCartao('Ana', 18, '11111111111', 1499);

    expect(consultarInadimplencia).toHaveBeenCalledTimes(1);
    expect(resultado.modalidade).toBe('Não aprovado');
  });
});

describe('Consulta de inadimplência', () => {
  beforeEach(() => {
    consultarInadimplencia.mockReset();
  });

  test('deve negar a solicitação de um cliente inadimplente', () => {
    consultarInadimplencia.mockReturnValue(true);

    const resultado = solicitarCartao('Ana', 30, '12345678900', 3000);

    expect(resultado).toEqual({
      nome: 'Ana',
      modalidade: 'Não aprovado',
      limite: 0,
      motivo: 'Cliente possui inadimplência'
    });
  });

  test('deve encaminhar o CPF informado para a consulta', () => {
    consultarInadimplencia.mockReturnValue(false);

    solicitarCartao('Ana', 30, '12345678900', 3000);

    expect(consultarInadimplencia).toHaveBeenCalledWith('12345678900');
  });

  test('a inadimplência deve impedir até mesmo a aprovação Premium', () => {
    consultarInadimplencia.mockReturnValue(true);

    const resultado = solicitarCartao('Ana', 30, '12345678900', 8000);

    expect(resultado.modalidade).toBe('Não aprovado');
    expect(resultado.limite).toBe(0);
  });
});

describe('Análise da renda', () => {
  beforeEach(() => {
    consultarInadimplencia.mockReset();
    consultarInadimplencia.mockReturnValue(false);
  });

  test('deve reprovar cliente adimplente com renda inferior a R$ 1.500', () => {
    const resultado = solicitarCartao('Ana', 30, '12345678900', 1499.99);

    expect(resultado).toEqual({
      nome: 'Ana',
      modalidade: 'Não aprovado',
      limite: 0,
      motivo: 'Renda insuficiente'
    });
  });

  test('deve aprovar modalidade Padrão com renda exatamente igual a R$ 1.500', () => {
    const resultado = solicitarCartao('Ana', 30, '12345678900', 1500);

    expect(resultado.modalidade).toBe('Padrão');
    expect(resultado.limite).toBe(1500);
  });

  test('deve aprovar modalidade Padrão com renda de R$ 4.999,99', () => {
    const resultado = solicitarCartao('Ana', 30, '12345678900', 4999.99);

    expect(resultado.modalidade).toBe('Padrão');
    expect(resultado.limite).toBe(1500);
  });

  test('deve aprovar modalidade Premium com renda exatamente igual a R$ 5.000', () => {
    const resultado = solicitarCartao('Ana', 30, '12345678900', 5000);

    expect(resultado.modalidade).toBe('Premium');
    expect(resultado.limite).toBe(10000);
  });

  test('deve aprovar modalidade Premium com renda superior a R$ 5.000', () => {
    const resultado = solicitarCartao('Ana', 30, '12345678900', 7500);

    expect(resultado.modalidade).toBe('Premium');
    expect(resultado.limite).toBe(10000);
  });
});

describe('Retorno da função', () => {
  beforeEach(() => {
    consultarInadimplencia.mockReset();
    consultarInadimplencia.mockReturnValue(false);
  });

  test('deve retornar os campos nome, modalidade, limite e motivo', () => {
    const resultado = solicitarCartao('Ana', 30, '12345678900', 3000);

    expect(resultado).toHaveProperty('nome');
    expect(resultado).toHaveProperty('modalidade');
    expect(resultado).toHaveProperty('limite');
    expect(resultado).toHaveProperty('motivo');
  });

  test('deve remover espaços em branco do início e do final do nome', () => {
    const resultado = solicitarCartao('  Ana Maria  ', 30, '12345678900', 3000);

    expect(resultado.nome).toBe('Ana Maria');
  });
});
