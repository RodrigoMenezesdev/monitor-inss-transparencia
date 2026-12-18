/**
 * Base estruturada para o Monitor de Transparência do INSS.
 * Combina indicadores nacionais públicos (Poder360 / Ministério da Previdência)
 * com estimativas regionais inspiradas nos dados abertos do Dataprev.
 */

export interface AgencyData {
  cod_agencia: string;
  nome_municipio: string;
  uf: string;
  estado_nome: string;
  regiao: 'Nordeste' | 'Sudeste' | 'Sul' | 'Norte' | 'Centro-Oeste';
  bairro: string;
  endereco: string;
  tempo_medio_dias: number;
  qtd_pendente: number;
}

export interface BenefitData {
  tipo: string;
  curto: string;
  tempo_medio: number;
  prazo_legal: number;
}

export interface QueueMonthData {
  mes: string;
  fila_milhoes: number;
  meta_milhoes: number;
}

export interface BottleneckData {
  motivo: string;
  percentual: number;
  descricao: string;
}

export const PRAZO_LEGAL_DIAS = 45;

export const MOCK_AGENCIES: AgencyData[] = [
  // NORDESTE — Paraíba (PB)
  { cod_agencia: '13001010', nome_municipio: 'JOÃO PESSOA', uf: 'PB', estado_nome: 'Paraíba', regiao: 'Nordeste', bairro: 'CENTRO (GETÚLIO VARGAS)', endereco: 'Av. Pres. Getúlio Vargas, 47', tempo_medio_dias: 72, qtd_pendente: 2840 },
  { cod_agencia: '13001080', nome_municipio: 'JOÃO PESSOA', uf: 'PB', estado_nome: 'Paraíba', regiao: 'Nordeste', bairro: 'SUL (CIDADE UNIVERSITÁRIA)', endereco: 'Rua Paulino dos Santos Coelho, 30', tempo_medio_dias: 64, qtd_pendente: 1920 },
  { cod_agencia: '13021020', nome_municipio: 'CAMPINA GRANDE', uf: 'PB', estado_nome: 'Paraíba', regiao: 'Nordeste', bairro: 'CATOLÉ', endereco: 'Rua Vigário Calixto, 418', tempo_medio_dias: 69, qtd_pendente: 2310 },
  { cod_agencia: '13021030', nome_municipio: 'CAMPINA GRANDE', uf: 'PB', estado_nome: 'Paraíba', regiao: 'Nordeste', bairro: 'DINAMÉRICA', endereco: 'Av. Dinamérica Alves Correia, s/n', tempo_medio_dias: 76, qtd_pendente: 2150 },
  { cod_agencia: '13021040', nome_municipio: 'CAMPINA GRANDE', uf: 'PB', estado_nome: 'Paraíba', regiao: 'Nordeste', bairro: 'TIRADENTES (CENTRO)', endereco: 'Rua Cel. João Lourenço Porto, 89', tempo_medio_dias: 58, qtd_pendente: 1640 },
  { cod_agencia: '13021090', nome_municipio: 'PATOS', uf: 'PB', estado_nome: 'Paraíba', regiao: 'Nordeste', bairro: 'BELA VISTA', endereco: 'Rua Jarbas Moura Costa, 26', tempo_medio_dias: 81, qtd_pendente: 1780 },

  // NORDESTE — Pernambuco (PE)
  { cod_agencia: '15001010', nome_municipio: 'RECIFE', uf: 'PE', estado_nome: 'Pernambuco', regiao: 'Nordeste', bairro: 'PINA', endereco: 'Av. Herculano Bandeira, 570', tempo_medio_dias: 74, qtd_pendente: 3120 },
  { cod_agencia: '15001040', nome_municipio: 'RECIFE', uf: 'PE', estado_nome: 'Pernambuco', regiao: 'Nordeste', bairro: 'AFOGADOS', endereco: 'Rua João Carlos Guimarães, 147', tempo_medio_dias: 88, qtd_pendente: 3650 },
  { cod_agencia: '15001060', nome_municipio: 'RECIFE', uf: 'PE', estado_nome: 'Pernambuco', regiao: 'Nordeste', bairro: 'ENCRUZILHADA', endereco: 'Av. Norte Miguel Arraes, 2008', tempo_medio_dias: 79, qtd_pendente: 2890 },

  // NORDESTE — Bahia (BA)
  { cod_agencia: '04001010', nome_municipio: 'SALVADOR', uf: 'BA', estado_nome: 'Bahia', regiao: 'Nordeste', bairro: 'COMÉRCIO', endereco: 'Rua Miguel Calmon, s/n', tempo_medio_dias: 78, qtd_pendente: 2980 },
  { cod_agencia: '04001020', nome_municipio: 'SALVADOR', uf: 'BA', estado_nome: 'Bahia', regiao: 'Nordeste', bairro: 'BROTAS', endereco: 'Av. Dom João VI, s/n', tempo_medio_dias: 94, qtd_pendente: 3650 },

  // NORDESTE — Ceará (CE)
  { cod_agencia: '05001010', nome_municipio: 'FORTALEZA', uf: 'CE', estado_nome: 'Ceará', regiao: 'Nordeste', bairro: 'ALDEOTA', endereco: 'Rua Torres Câmara, 535', tempo_medio_dias: 62, qtd_pendente: 1850 },
  { cod_agencia: '05001020', nome_municipio: 'FORTALEZA', uf: 'CE', estado_nome: 'Ceará', regiao: 'Nordeste', bairro: 'PARANGABA', endereco: 'Rua Eduardo Perdigão, s/n', tempo_medio_dias: 102, qtd_pendente: 3420 },

  // NORDESTE — Rio Grande do Norte (RN)
  { cod_agencia: '18001010', nome_municipio: 'NATAL', uf: 'RN', estado_nome: 'Rio Grande do Norte', regiao: 'Nordeste', bairro: 'CENTRO (TIROL)', endereco: 'Rua Apodi, 2150', tempo_medio_dias: 66, qtd_pendente: 2040 },
  { cod_agencia: '18001030', nome_municipio: 'NATAL', uf: 'RN', estado_nome: 'Rio Grande do Norte', regiao: 'Nordeste', bairro: 'SUL (LAGOA NOVA)', endereco: 'Rua Pe. João Damasceno, 1950', tempo_medio_dias: 59, qtd_pendente: 1710 },

  // NORDESTE — Alagoas (AL), Piauí (PI), Maranhão (MA), Sergipe (SE)
  { cod_agencia: '02001010', nome_municipio: 'MACEIÓ', uf: 'AL', estado_nome: 'Alagoas', regiao: 'Nordeste', bairro: 'ARY PITOMBO (CENTRO)', endereco: 'Praça dos Palmares, 232', tempo_medio_dias: 77, qtd_pendente: 2490 },
  { cod_agencia: '16001010', nome_municipio: 'TERESINA', uf: 'PI', estado_nome: 'Piauí', regiao: 'Nordeste', bairro: 'CENTRO', endereco: 'Rua Areolino de Abreu, 1015', tempo_medio_dias: 71, qtd_pendente: 2180 },
  { cod_agencia: '10001010', nome_municipio: 'SÃO LUÍS', uf: 'MA', estado_nome: 'Maranhão', regiao: 'Nordeste', bairro: 'DEODORO (CENTRO)', endereco: 'Rua da Paz, 629', tempo_medio_dias: 89, qtd_pendente: 3290 },
  { cod_agencia: '22001010', nome_municipio: 'ARACAJU', uf: 'SE', estado_nome: 'Sergipe', regiao: 'Nordeste', bairro: 'SIQUEIRA CAMPOS', endereco: 'Rua Florianópolis, 349', tempo_medio_dias: 63, qtd_pendente: 1620 },

  // SUDESTE — São Paulo (SP), Rio de Janeiro (RJ), Minas Gerais (MG), Espírito Santo (ES)
  { cod_agencia: '21001010', nome_municipio: 'SÃO PAULO', uf: 'SP', estado_nome: 'São Paulo', regiao: 'Sudeste', bairro: 'CENTRO', endereco: 'Viaduto Santa Ifigênia, 266', tempo_medio_dias: 42, qtd_pendente: 2100 },
  { cod_agencia: '21001020', nome_municipio: 'SÃO PAULO', uf: 'SP', estado_nome: 'São Paulo', regiao: 'Sudeste', bairro: 'PAULISTA', endereco: 'Rua Haddock Lobo, 118', tempo_medio_dias: 35, qtd_pendente: 1100 },
  { cod_agencia: '21001030', nome_municipio: 'SÃO PAULO', uf: 'SP', estado_nome: 'São Paulo', regiao: 'Sudeste', bairro: 'PINHEIROS', endereco: 'Rua Pais Leme, 165', tempo_medio_dias: 38, qtd_pendente: 1300 },
  { cod_agencia: '21001040', nome_municipio: 'SÃO PAULO', uf: 'SP', estado_nome: 'São Paulo', regiao: 'Sudeste', bairro: 'ITAQUERA', endereco: 'Rua Virgínia Ferni, 1770', tempo_medio_dias: 115, qtd_pendente: 4500 },
  { cod_agencia: '21024010', nome_municipio: 'CAMPINAS', uf: 'SP', estado_nome: 'São Paulo', regiao: 'Sudeste', bairro: 'CENTRO', endereco: 'Av. Barão de Itapura, 1085', tempo_medio_dias: 58, qtd_pendente: 1940 },
  { cod_agencia: '19001010', nome_municipio: 'RIO DE JANEIRO', uf: 'RJ', estado_nome: 'Rio de Janeiro', regiao: 'Sudeste', bairro: 'CENTRO', endereco: 'Praça da Bandeira, 96', tempo_medio_dias: 45, qtd_pendente: 1250 },
  { cod_agencia: '19001020', nome_municipio: 'RIO DE JANEIRO', uf: 'RJ', estado_nome: 'Rio de Janeiro', regiao: 'Sudeste', bairro: 'IRAJÁ', endereco: 'Av. Brasil, 17673', tempo_medio_dias: 110, qtd_pendente: 3400 },
  { cod_agencia: '19001030', nome_municipio: 'RIO DE JANEIRO', uf: 'RJ', estado_nome: 'Rio de Janeiro', regiao: 'Sudeste', bairro: 'COPACABANA', endereco: 'Rua Tonelero, 260', tempo_medio_dias: 30, qtd_pendente: 890 },
  { cod_agencia: '11001010', nome_municipio: 'BELO HORIZONTE', uf: 'MG', estado_nome: 'Minas Gerais', regiao: 'Sudeste', bairro: 'CENTRO-SUL', endereco: 'Av. Afonso Pena, 1316', tempo_medio_dias: 64, qtd_pendente: 2450 },
  { cod_agencia: '11001020', nome_municipio: 'BELO HORIZONTE', uf: 'MG', estado_nome: 'Minas Gerais', regiao: 'Sudeste', bairro: 'BARREIRO', endereco: 'Av. Sinfrônio Brochado, 1140', tempo_medio_dias: 96, qtd_pendente: 3120 },
  { cod_agencia: '07001010', nome_municipio: 'VITÓRIA', uf: 'ES', estado_nome: 'Espírito Santo', regiao: 'Sudeste', bairro: 'PRAIA DO SUÁ', endereco: 'Av. Nossa Senhora dos Navegantes, 755', tempo_medio_dias: 43, qtd_pendente: 910 },

  // SUL — Paraná (PR), Rio Grande do Sul (RS), Santa Catarina (SC)
  { cod_agencia: '14001010', nome_municipio: 'CURITIBA', uf: 'PR', estado_nome: 'Paraná', regiao: 'Sul', bairro: 'CENTRO', endereco: 'Rua João Negrão, 11', tempo_medio_dias: 39, qtd_pendente: 1120 },
  { cod_agencia: '14001020', nome_municipio: 'CURITIBA', uf: 'PR', estado_nome: 'Paraná', regiao: 'Sul', bairro: 'PORTÃO', endereco: 'Av. República Argentina, 3260', tempo_medio_dias: 44, qtd_pendente: 1410 },
  { cod_agencia: '17001010', nome_municipio: 'PORTO ALEGRE', uf: 'RS', estado_nome: 'Rio Grande do Sul', regiao: 'Sul', bairro: 'CENTRO HISTÓRICO', endereco: 'Travessa Mário Cinco Paus, s/n', tempo_medio_dias: 47, qtd_pendente: 1580 },
  { cod_agencia: '20001010', nome_municipio: 'FLORIANÓPOLIS', uf: 'SC', estado_nome: 'Santa Catarina', regiao: 'Sul', bairro: 'CENTRO', endereco: 'Praça Pereira Oliveira, 13', tempo_medio_dias: 34, qtd_pendente: 760 },

  // CENTRO-OESTE — Distrito Federal (DF), Goiás (GO)
  { cod_agencia: '06001010', nome_municipio: 'BRASÍLIA', uf: 'DF', estado_nome: 'Distrito Federal', regiao: 'Centro-Oeste', bairro: 'ASA SUL', endereco: 'SEPS 702/902, Conj. B', tempo_medio_dias: 51, qtd_pendente: 1890 },
  { cod_agencia: '08001010', nome_municipio: 'GOIÂNIA', uf: 'GO', estado_nome: 'Goiás', regiao: 'Centro-Oeste', bairro: 'SETOR OESTE', endereco: 'Av. Araguaia, 368', tempo_medio_dias: 49, qtd_pendente: 1640 },

  // NORTE — Amazonas (AM), Pará (PA)
  { cod_agencia: '03001010', nome_municipio: 'MANAUS', uf: 'AM', estado_nome: 'Amazonas', regiao: 'Norte', bairro: 'CENTRO', endereco: 'Av. Sete de Setembro, 285', tempo_medio_dias: 73, qtd_pendente: 2540 },
  { cod_agencia: '12001010', nome_municipio: 'BELÉM', uf: 'PA', estado_nome: 'Pará', regiao: 'Norte', bairro: 'NAZARÉ', endereco: 'Av. Nazaré, 133', tempo_medio_dias: 79, qtd_pendente: 2870 },
];

export const MOCK_BENEFITS: BenefitData[] = [
  { tipo: 'BPC / LOAS', curto: 'BPC / LOAS', tempo_medio: 115, prazo_legal: 45 },
  { tipo: 'Aposentadoria por Tempo', curto: 'Aposent. Tempo', tempo_medio: 95, prazo_legal: 45 },
  { tipo: 'Aposentadoria por Idade', curto: 'Aposent. Idade', tempo_medio: 82, prazo_legal: 45 },
  { tipo: 'Pensão por Morte', curto: 'Pensão Morte', tempo_medio: 60, prazo_legal: 45 },
  { tipo: 'Auxílio-Doença', curto: 'Auxílio-Doença', tempo_medio: 45, prazo_legal: 45 },
  { tipo: 'Salário-Maternidade', curto: 'Sal. Maternidade', tempo_medio: 30, prazo_legal: 45 },
];

export const QUEUE_EVOLUTION_2026: QueueMonthData[] = [
  { mes: 'Jun/26', fila_milhoes: 1.62, meta_milhoes: 1.3 },
  { mes: 'Jul/26', fila_milhoes: 1.54, meta_milhoes: 1.3 },
  { mes: 'Ago/26', fila_milhoes: 1.46, meta_milhoes: 1.3 },
  { mes: 'Set/26', fila_milhoes: 1.39, meta_milhoes: 1.3 },
  { mes: 'Out/26', fila_milhoes: 1.31, meta_milhoes: 1.3 },
  { mes: 'Nov/26', fila_milhoes: 1.231, meta_milhoes: 1.3 },
];

export const QUEUE_BOTTLENECKS: BottleneckData[] = [
  {
    motivo: 'Aguardando Análise Administrativa',
    percentual: 46,
    descricao: 'Requerimentos na fila inicial para conferência de vínculos e documentos.',
  },
  {
    motivo: 'Perícia Médica Federal',
    percentual: 31,
    descricao: 'Pedidos de auxílio-doença e BPC aguardando avaliação médico-pericial.',
  },
  {
    motivo: 'Exigência Documental do Segurado',
    percentual: 23,
    descricao: 'Processos parados aguardando envio de comprovantes no Meu INSS.',
  },
];

export interface ApprovalDecisionData {
  beneficio: string;
  concedido: number;
  indeferido: number;
}

export interface MedicalExamRegionData {
  regiao: string;
  espera_pericia_dias: number;
  pedidos_aguardando: string;
  peritos_ativos: number;
}

export interface LegalPriorityItem {
  grupo: string;
  regra: string;
  como_solicitar: string;
}

export const APPROVAL_DECISION_DATA: ApprovalDecisionData[] = [
  { beneficio: 'Sal. Maternidade', concedido: 74, indeferido: 26 },
  { beneficio: 'Pensão Morte', concedido: 68, indeferido: 32 },
  { beneficio: 'Aposent. Idade', concedido: 61, indeferido: 39 },
  { beneficio: 'Auxílio-Doença', concedido: 52, indeferido: 48 },
  { beneficio: 'BPC / LOAS', concedido: 41, indeferido: 59 },
];

export const MEDICAL_EXAM_REGIONS: MedicalExamRegionData[] = [
  { regiao: 'Sul (PR, RS, SC)', espera_pericia_dias: 34, pedidos_aguardando: '142 mil', peritos_ativos: 680 },
  { regiao: 'Sudeste (SP, RJ, MG, ES)', espera_pericia_dias: 52, pedidos_aguardando: '418 mil', peritos_ativos: 1490 },
  { regiao: 'Centro-Oeste (DF, GO, MT, MS)', espera_pericia_dias: 59, pedidos_aguardando: '96 mil', peritos_ativos: 310 },
  { regiao: 'Norte (AM, PA, RO, TO...)', espera_pericia_dias: 74, pedidos_aguardando: '115 mil', peritos_ativos: 225 },
  { regiao: 'Nordeste (BA, CE, PE, MA...)', espera_pericia_dias: 78, pedidos_aguardando: '364 mil', peritos_ativos: 740 },
];

export const LEGAL_PRIORITIES: LegalPriorityItem[] = [
  {
    grupo: 'Superprioridade (80 anos ou mais)',
    regra: 'Preferência absoluta sobre todos os demais pedidos, inclusive sobre outros idosos (Lei nº 13.466/2017).',
    como_solicitar: 'Identificação automática pelo CPF no Meu INSS ou solicitação no protocolo presencial.',
  },
  {
    grupo: 'Pessoa Idosa (60 a 79 anos)',
    regra: 'Tramitação prioritária garantida pelo Estatuto da Pessoa Idosa (Lei nº 10.741/2003).',
    como_solicitar: 'Confirmar data de nascimento atualizada no cadastro Gov.br e no requerimento.',
  },
  {
    grupo: 'Doenças Graves e Incapacidade Severa',
    regra: 'Prioridade administrativa prevista no Art. 69-A da Lei nº 9.784/99 e normas internas do INSS.',
    como_solicitar: 'Anexar laudo médico atualizado com CID legível, data e assinatura médica no Meu INSS.',
  },
  {
    grupo: 'Pessoa com Deficiência (PCD) e BPC',
    regra: 'Atendimento prioritário e possibilidade de perícia domiciliar/hospitalar em casos de impossibilidade de locomoção.',
    como_solicitar: 'Manter CadÚnico atualizado e anexar relatório biopsicossocial no requerimento.',
  },
];

export const GLOBAL_METRICS = {
  total_fila: 1231000,
  fluxo_mensal: 1300000,
  tempo_medio_nacional: 21,
  referencia: 'nov/2026 (balanço dez/2026)',
};
