import React, { useState, useEffect, useCallback } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  AreaChart,
  Area,
} from 'recharts';
import {
  Clock,
  TrendingDown,
  Scale,
  PhoneCall,
  ExternalLink,
  ShieldAlert,
  Stethoscope,
  FileCheck2,
  Award,
  BookOpen,
  RefreshCw,
  Newspaper,
} from 'lucide-react';
import {
  MOCK_BENEFITS,
  QUEUE_EVOLUTION_2026,
  QUEUE_BOTTLENECKS,
  PRAZO_LEGAL_DIAS,
  APPROVAL_DECISION_DATA,
  MEDICAL_EXAM_REGIONS,
  LEGAL_PRIORITIES,
} from '../data/mockData';

export const InssAnalyticsSection: React.FC = () => {
  const [liveNews, setLiveNews] = useState<{ title: string; url: string }[]>([]);
  const [newsLoading, setNewsLoading] = useState(true);
  const [newsError, setNewsError] = useState(false);
  const [newsSyncedAt, setNewsSyncedAt] = useState<string | null>(null);

  const loadLiveNews = useCallback(async () => {
    setNewsLoading(true);
    setNewsError(false);
    try {
      const resp = await fetch(`/api/inss/noticias?_t=${Date.now()}`, { cache: 'no-store' });
      if (!resp.ok) throw new Error('Falha ao buscar notícias');
      const data = await resp.json();
      setLiveNews(Array.isArray(data.items) ? data.items : []);
      setNewsSyncedAt(new Date().toLocaleTimeString('pt-BR'));
    } catch {
      setNewsError(true);
    } finally {
      setNewsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLiveNews();
  }, [loadLiveNews]);

  return (
    <div className="space-y-8">
      {/* LINHA 1: ESPERA POR BENEFÍCIO + EVOLUÇÃO DA FILA */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Tempo Médio por Benefício vs Prazo Legal (45 dias) */}
        <div className="lg:col-span-7 bg-white p-6 md:p-8 rounded-[2rem] border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-6 border-b border-slate-100">
              <div>
                <h3 className="text-lg md:text-xl font-black text-slate-900 flex items-center gap-2.5 uppercase italic tracking-tighter">
                  <Clock size={20} className="text-[#003366]" />
                  Espera por Benefício vs. Prazo Legal
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Prazo máximo previsto em lei: 45 dias · Acima disso cabe recurso administrativo ou judicial
                </p>
              </div>
              <a
                href="https://www.gov.br/previdencia/pt-br/assuntos/previdencia-social/paineis-estatisticos"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-[#003366] hover:underline flex items-center gap-1 shrink-0"
              >
                <span>Painéis MPS</span>
                <ExternalLink size={12} />
              </a>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={MOCK_BENEFITS}
                  layout="vertical"
                  margin={{ top: 8, right: 28, left: 8, bottom: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                  <XAxis
                    type="number"
                    domain={[0, 130]}
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    unit="d"
                  />
                  <YAxis
                    type="category"
                    dataKey="curto"
                    width={118}
                    tick={{ fontSize: 12, fill: '#334155', fontWeight: 600 }}
                  />
                  <Tooltip
                    formatter={(value: number) => [`${value} dias`, 'Tempo médio']}
                    contentStyle={{
                      borderRadius: '10px',
                      borderColor: '#e2e8f0',
                      fontSize: '12px',
                    }}
                  />
                  <ReferenceLine
                    x={PRAZO_LEGAL_DIAS}
                    stroke="#003366"
                    strokeDasharray="4 4"
                    strokeWidth={2}
                    label={{
                      value: 'Prazo Legal (45d)',
                      position: 'top',
                      fill: '#003366',
                      fontSize: 11,
                      fontWeight: 700,
                    }}
                  />
                  <Bar dataKey="tempo_medio" radius={[0, 6, 6, 0]} barSize={22}>
                    {MOCK_BENEFITS.map((entry) => (
                      <Cell
                        key={entry.tipo}
                        fill={entry.tempo_medio > PRAZO_LEGAL_DIAS ? '#e11d48' : '#059669'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
            <div className="flex items-center gap-5">
              <span className="flex items-center gap-1.5 font-medium">
                <span className="w-2.5 h-2.5 rounded-xs bg-rose-600 inline-block" />
                Acima de 45 dias (em atraso)
              </span>
              <span className="flex items-center gap-1.5 font-medium">
                <span className="w-2.5 h-2.5 rounded-xs bg-emerald-600 inline-block" />
                Dentro do prazo legal
              </span>
            </div>
            <span className="font-mono text-slate-400">Ref: Nov/2026 (estimativas por espécie)</span>
          </div>
        </div>

        {/* Evolução do Estoque vs Fluxo Mensal & Gargalos */}
        <div className="lg:col-span-5 bg-white p-6 md:p-8 rounded-[2rem] border border-slate-200 shadow-sm flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-slate-100">
              <h3 className="text-lg font-black text-slate-900 flex items-center gap-2 uppercase italic tracking-tighter">
                <TrendingDown size={20} className="text-emerald-600" />
                Estoque vs. Fluxo Mensal
              </h3>
              <a
                href="https://www.gov.br/previdencia/pt-br/assuntos/previdencia-social/Dados-estatisticos-previdencia-social-e-inss"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-[#003366] hover:underline flex items-center gap-1"
              >
                <span>BEPS / MPS</span>
                <ExternalLink size={12} />
              </a>
            </div>

            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={QUEUE_EVOLUTION_2026}
                  margin={{ top: 8, right: 10, left: -16, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="filaGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#003366" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#003366" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="mes" tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis domain={[0.9, 1.8]} tick={{ fontSize: 11, fill: '#64748b' }} unit="M" />
                  <Tooltip
                    formatter={(value: number) => [`${value.toFixed(3)} Mi`, 'Estoque pendente']}
                    contentStyle={{
                      borderRadius: '10px',
                      borderColor: '#e2e8f0',
                      fontSize: '12px',
                    }}
                  />
                  <ReferenceLine
                    y={1.3}
                    stroke="#d97706"
                    strokeDasharray="4 4"
                    label={{
                      value: 'Fluxo mensal médio: 1,3 Mi',
                      position: 'insideTopRight',
                      fill: '#b45309',
                      fontSize: 11,
                      fontWeight: 700,
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="fila_milhoes"
                    stroke="#003366"
                    strokeWidth={2.5}
                    fill="url(#filaGradient)"
                    dot={{ r: 3.5, fill: '#003366', stroke: '#fff', strokeWidth: 1.5 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Principais Gargalos da Fila
            </h4>
            {QUEUE_BOTTLENECKS.map((item) => (
              <div key={item.motivo} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">{item.motivo}</span>
                  <span className="font-mono font-bold text-[#003366] tabular-nums">
                    {item.percentual}%
                  </span>
                </div>
                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#003366] rounded-full"
                    style={{ width: `${item.percentual}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* LINHA 2: APROVAÇÃO VS INDEFERIMENTO + PERÍCIA MÉDICA FEDERAL */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Taxa de Concessão vs Indeferimento */}
        <div className="lg:col-span-6 bg-white p-6 md:p-8 rounded-[2rem] border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-5 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-black text-slate-900 flex items-center gap-2 uppercase italic tracking-tighter">
                  <FileCheck2 size={20} className="text-[#003366]" />
                  Aprovação vs. Indeferimento
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Percentual médio de pedidos concedidos ou negados na análise inicial
                </p>
              </div>
              <a
                href="https://www.gov.br/inss/pt-br/acesso-a-informacao/judicializacao-de-beneficios"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-[#003366] hover:underline flex items-center gap-1 shrink-0"
              >
                <span>Judicialização INSS</span>
                <ExternalLink size={12} />
              </a>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={APPROVAL_DECISION_DATA}
                  layout="vertical"
                  margin={{ top: 4, right: 20, left: 8, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                  <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} unit="%" />
                  <YAxis
                    type="category"
                    dataKey="beneficio"
                    width={116}
                    tick={{ fontSize: 12, fill: '#334155', fontWeight: 600 }}
                  />
                  <Tooltip
                    formatter={(value: number, name: string) => [
                      `${value}%`,
                      name === 'concedido' ? 'Concedidos' : 'Indeferidos (Negados)',
                    ]}
                    contentStyle={{ borderRadius: '10px', borderColor: '#e2e8f0', fontSize: '12px' }}
                  />
                  <Bar dataKey="concedido" stackId="decisao" fill="#059669" barSize={20} radius={[0, 0, 0, 0]} />
                  <Bar dataKey="indeferido" stackId="decisao" fill="#e11d48" barSize={20} radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
            <div className="flex items-center gap-5">
              <span className="flex items-center gap-1.5 font-medium">
                <span className="w-2.5 h-2.5 rounded-xs bg-emerald-600 inline-block" />
                Concedidos
              </span>
              <span className="flex items-center gap-1.5 font-medium">
                <span className="w-2.5 h-2.5 rounded-xs bg-rose-600 inline-block" />
                Indeferidos (cabe recurso em 30 dias)
              </span>
            </div>
            <a
              href="https://www.gov.br/inss/pt-br/acesso-a-informacao/dados-abertos"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-[#003366] hover:underline flex items-center gap-1"
            >
              <span>Dados Abertos INSS</span>
              <ExternalLink size={11} />
            </a>
          </div>
        </div>

        {/* Fila de Perícia Médica Federal e Estrutura */}
        <div className="lg:col-span-6 bg-white p-6 md:p-8 rounded-[2rem] border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-5 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-black text-slate-900 flex items-center gap-2 uppercase italic tracking-tighter">
                  <Stethoscope size={20} className="text-[#003366]" />
                  Fila de Perícia Médica por Região
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Espera média para agendamento presencial e capacidade de peritos médicos
                </p>
              </div>
              <a
                href="https://www.gov.br/previdencia/pt-br/composicao/secretarias/departamento-de-pericia-medica-federal"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-[#003366] hover:underline flex items-center gap-1 shrink-0"
              >
                <span>Perícia Médica (MPS)</span>
                <ExternalLink size={12} />
              </a>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-400">
                    <th className="py-2.5 pr-3 font-bold">Região</th>
                    <th className="py-2.5 px-3 font-bold text-right">Espera</th>
                    <th className="py-2.5 px-3 font-bold text-right">Na Fila</th>
                    <th className="py-2.5 pl-3 font-bold text-right">Peritos</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {MEDICAL_EXAM_REGIONS.map((item) => (
                    <tr key={item.regiao} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 pr-3 font-semibold text-slate-800">{item.regiao}</td>
                      <td
                        className={`py-3 px-3 text-right font-mono font-bold tabular-nums ${
                          item.espera_pericia_dias > PRAZO_LEGAL_DIAS ? 'text-rose-600' : 'text-emerald-600'
                        }`}
                      >
                        {item.espera_pericia_dias}d
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-slate-600 tabular-nums">
                        {item.pedidos_aguardando}
                      </td>
                      <td className="py-3 pl-3 text-right font-mono text-slate-700 font-semibold tabular-nums">
                        {item.peritos_ativos.toLocaleString('pt-BR')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span>Atestmed dispensa perícia presencial em afastamentos curtos elegíveis.</span>
            <a
              href="https://www.gov.br/previdencia/pt-br/acesso-a-informacao/transparencia-e-prestacao-de-contas"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-[#003366] hover:underline flex items-center gap-1"
            >
              <span>Prestação de Contas</span>
              <ExternalLink size={11} />
            </a>
          </div>
        </div>
      </div>

      {/* GUIA DE PRIORIDADE LEGAL NO INSS */}
      <div className="bg-white p-6 md:p-8 rounded-[2rem] border border-slate-200 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 pb-5 mb-6 border-b border-slate-100">
          <div>
            <h3 className="text-lg md:text-xl font-black text-slate-900 flex items-center gap-2.5 uppercase italic tracking-tighter">
              <Award size={20} className="text-[#003366]" />
              Quem Tem Prioridade Legal na Análise do INSS
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Critérios garantidos por lei federal para agilizar a tramitação de benefícios e perícias
            </p>
          </div>
          <a
            href="https://www.gov.br/inss/pt-br/acesso-a-informacao/acoes-e-programas/carta-de-servicos"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-bold text-[#003366] hover:underline flex items-center gap-1 shrink-0"
          >
            <span>Carta de Serviços INSS</span>
            <ExternalLink size={12} />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {LEGAL_PRIORITIES.map((item) => (
            <div key={item.grupo} className="p-5 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
              <h4 className="font-bold text-sm text-[#003366]">{item.grupo}</h4>
              <p className="text-xs text-slate-600 leading-relaxed">{item.regra}</p>
              <p className="text-xs text-slate-700 font-medium pt-1">
                <span className="font-bold text-slate-900">Como solicitar:</span> {item.como_solicitar}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* SEÇÃO PRÁTICA: SEUS DIREITOS E CANAIS OFICIAIS */}
      <div className="bg-white p-6 md:p-8 rounded-[2rem] border border-slate-200 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 pb-5 mb-6 border-b border-slate-100">
          <div>
            <h3 className="text-lg md:text-xl font-black text-slate-900 flex items-center gap-2.5 uppercase italic tracking-tighter">
              <Scale size={20} className="text-[#003366]" />
              Pedido Passou de 45 Dias? Canais Oficiais do Cidadão
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Ações gratuitas e oficiais para cobrar análise quando o INSS descumpre o prazo legal
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-400">Lei nº 9.784/99 · Acordo STF/INSS</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-100">
          <div className="pb-5 md:pb-0 md:pr-6 flex flex-col justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <PhoneCall size={16} className="text-[#003366]" />
                <span>01. Meu INSS e Central 135</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Verifique se há exigência pendente no seu processo. Muitos pedidos ficam parados apenas por falta de anexo simples.
              </p>
            </div>
            <a
              href="https://meu.inss.gov.br/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#003366] hover:underline"
            >
              <span>Acessar Meu INSS</span>
              <ExternalLink size={12} />
            </a>
          </div>

          <div className="py-5 md:py-0 md:px-6 flex flex-col justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <ShieldAlert size={16} className="text-amber-600" />
                <span>02. Ouvidoria Oficial (Fala.BR)</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Com o número de protocolo em mãos, registre reclamação formal por atraso diretamente na plataforma da CGU.
              </p>
            </div>
            <a
              href="https://falabr.cgu.gov.br/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#003366] hover:underline"
            >
              <span>Abrir Ouvidoria Fala.BR</span>
              <ExternalLink size={12} />
            </a>
          </div>

          <div className="pt-5 md:pt-0 md:pl-6 flex flex-col justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Scale size={16} className="text-emerald-700" />
                <span>03. Defensoria Pública (DPU)</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Se o prazo de 45 a 90 dias já venceu sem resposta, a DPU oferece orientação gratuita para requerer análise judicial.
              </p>
            </div>
            <a
              href="https://www.dpu.gov.br/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#003366] hover:underline"
            >
              <span>Consultar Defensoria Pública</span>
              <ExternalLink size={12} />
            </a>
          </div>
        </div>
      </div>

      {/* NOTÍCIAS OFICIAIS AO VIVO DA PREVIDÊNCIA / INSS */}
      <div className="bg-white p-6 md:p-8 rounded-[2rem] border border-slate-200 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-5 border-b border-slate-100">
          <div>
            <h3 className="text-lg md:text-xl font-black text-slate-900 flex items-center gap-2.5 uppercase italic tracking-tighter">
              <Newspaper size={20} className="text-[#003366]" />
              Últimos Comunicados Oficiais (gov.br/previdencia)
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              {newsSyncedAt
                ? `Atualizado direto do portal oficial às ${newsSyncedAt} (sem cache)`
                : 'Consultando atualizações oficiais do Ministério da Previdência Social...'}
            </p>
          </div>
          <button
            type="button"
            onClick={loadLiveNews}
            disabled={newsLoading}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 disabled:opacity-60 text-[#003366] font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 self-start sm:self-auto"
          >
            <RefreshCw size={13} className={newsLoading ? 'animate-spin' : ''} />
            <span>Atualizar</span>
          </button>
        </div>

        {newsLoading && liveNews.length === 0 ? (
          <div className="space-y-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-10 bg-slate-100 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : newsError && liveNews.length === 0 ? (
          <div className="py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-600">
            <span>Não foi possível conectar ao portal oficial neste momento.</span>
            <button
              type="button"
              onClick={loadLiveNews}
              className="font-bold text-[#003366] hover:underline cursor-pointer"
            >
              Tentar novamente
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {liveNews.map((item) => (
              <a
                key={item.url}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="py-3 flex items-center justify-between gap-4 text-sm font-semibold text-slate-800 hover:text-[#003366] transition-colors group"
              >
                <span className="leading-snug">{item.title}</span>
                <ExternalLink size={14} className="text-slate-400 group-hover:text-[#003366] shrink-0" />
              </a>
            ))}
          </div>
        )}
      </div>

      {/* REPOSITÓRIO DE FONTES OFICIAIS VERIFICADAS */}
      <div className="bg-slate-100/80 p-6 rounded-2xl border border-slate-200">
        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-700 mb-3">
          <BookOpen size={15} className="text-[#003366]" />
          <span>Fontes Oficiais e Bases de Transparência Consultadas</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-2 text-xs">
          {[
            {
              label: 'Painéis Estatísticos (Previdência Social)',
              url: 'https://www.gov.br/previdencia/pt-br/assuntos/previdencia-social/paineis-estatisticos',
            },
            {
              label: 'Dados Estatísticos e BEPS (INSS / MPS)',
              url: 'https://www.gov.br/previdencia/pt-br/assuntos/previdencia-social/Dados-estatisticos-previdencia-social-e-inss',
            },
            {
              label: 'Dados Abertos do INSS (gov.br)',
              url: 'https://www.gov.br/inss/pt-br/acesso-a-informacao/dados-abertos',
            },
            {
              label: 'Departamento de Perícia Médica Federal',
              url: 'https://www.gov.br/previdencia/pt-br/composicao/secretarias/departamento-de-pericia-medica-federal',
            },
            {
              label: 'Carta de Serviços e Prioridades (INSS)',
              url: 'https://www.gov.br/inss/pt-br/acesso-a-informacao/acoes-e-programas/carta-de-servicos',
            },
            {
              label: 'Canais de Atendimento e Agências (INSS)',
              url: 'https://www.gov.br/inss/pt-br/canais_atendimento',
            },
          ].map((src) => (
            <a
              key={src.url}
              href={src.url}
              target="_blank"
              rel="noopener noreferrer"
              className="py-1 font-semibold text-[#003366] hover:underline flex items-center gap-1.5"
            >
              <span className="truncate">{src.label}</span>
              <ExternalLink size={11} className="shrink-0" />
            </a>
          ))}
        </div>
      </div>
    </div>
  );
};
