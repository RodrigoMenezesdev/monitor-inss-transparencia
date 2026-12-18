/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  MapPin,
  Clock,
  Users,
  TrendingDown,
  TrendingUp,
  Info,
  Activity,
  ExternalLink,
  Menu,
  X,
  LayoutDashboard,
  Search,
  RefreshCw,
  Globe,
  Copy,
  Check
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ImpostometroSection } from './components/ImpostometroSection';
import { InssAnalyticsSection } from './components/InssAnalyticsSection';
import { MOCK_AGENCIES, PRAZO_LEGAL_DIAS } from './data/mockData';

interface LiveArticle {
  title: string;
  url: string;
  source: string;
  pubDate: string;
  timestamp: number;
}

const formatPubDate = (raw: string, ts: number) => {
  if (!ts && !raw) return 'Recente';
  const d = ts ? new Date(ts) : new Date(raw);
  if (isNaN(d.getTime())) return 'Recente';
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

const LivePressHighlightCard = () => {
  const [articles, setArticles] = useState<LiveArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchArticles = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const resp = await fetch(`/api/inss/materias?_t=${Date.now()}`, { cache: 'no-store' });
      if (!resp.ok) throw new Error('Falha ao buscar matérias');
      const data = await resp.json();
      setArticles(Array.isArray(data.items) ? data.items : []);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchArticles();
  }, [fetchArticles]);

  const featured = articles[0];
  const others = articles.slice(1, 5);

  return (
    <div className="p-6 md:p-8 bg-[#003366] border border-blue-800 rounded-[1.5rem] md:rounded-[2rem] shadow-xl space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
        <div className="p-3 bg-white/10 rounded-2xl border border-white/10 shrink-0">
          <Info className="w-8 h-8 text-[#ffcc00]" />
        </div>

        <div className="flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs text-blue-200/80 font-semibold">
            <span>Cobertura Atualizada da Imprensa</span>
            {featured && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#ffcc00]">
                  {featured.source} ({formatPubDate(featured.pubDate, featured.timestamp)})
                </span>
              </>
            )}
          </div>

          {loading && !featured ? (
            <div className="space-y-2 py-1">
              <div className="h-5 w-3/4 bg-white/15 rounded animate-pulse" />
              <div className="h-4 w-1/2 bg-white/10 rounded animate-pulse" />
            </div>
          ) : featured ? (
            <h4 className="font-black text-white text-base md:text-xl leading-snug">
              {featured.title}
            </h4>
          ) : (
            <h4 className="font-black text-white text-base md:text-lg">
              {error
                ? 'Não foi possível carregar as matérias recentes no momento.'
                : 'Consulte a cobertura atualizada sobre a fila e benefícios do INSS.'}
            </h4>
          )}

          <p className="text-xs text-blue-200/75">
            Matérias carregadas ao vivo do Poder360 e da imprensa nacional (últimos 30 dias, sem cache).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto shrink-0">
          <button
            type="button"
            onClick={fetchArticles}
            disabled={loading}
            className="flex items-center justify-center gap-1.5 px-4 py-3 bg-white/10 hover:bg-white/20 disabled:opacity-60 text-white rounded-xl border border-white/10 transition-all font-bold text-xs uppercase tracking-wider cursor-pointer"
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            <span>Atualizar</span>
          </button>
          <a
            href={featured ? featured.url : 'https://www.poder360.com.br/tag/inss/'}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 md:flex-initial flex items-center justify-center gap-2 px-5 py-3 bg-[#ffcc00] hover:bg-amber-300 text-[#003366] rounded-xl transition-all font-black text-xs uppercase tracking-widest"
          >
            <span>Ler Matéria</span>
            <ExternalLink size={14} />
          </a>
        </div>
      </div>

      {others.length > 0 && (
        <div className="pt-4 border-t border-white/10 grid grid-cols-1 md:grid-cols-2 gap-3">
          {others.map((art) => (
            <a
              key={art.url}
              href={art.url}
              target="_blank"
              rel="noopener noreferrer"
              className="p-3.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-colors flex items-start justify-between gap-3 group"
            >
              <div className="space-y-1">
                <p className="text-xs font-bold text-white group-hover:text-[#ffcc00] transition-colors leading-snug">
                  {art.title}
                </p>
                <span className="text-[11px] text-blue-200/75 block">
                  {art.source} · {formatPubDate(art.pubDate, art.timestamp)}
                </span>
              </div>
              <ExternalLink size={13} className="text-blue-200/60 group-hover:text-[#ffcc00] shrink-0 mt-0.5" />
            </a>
          ))}
        </div>
      )}
    </div>
  );
};

const normalizeText = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

// --- Componente de Ranking de Cidades e Consulta Regional ---
const RankingSection = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeQuery, setActiveQuery] = useState('São Paulo');
  const searchBoxRef = useRef<HTMLDivElement>(null);

  const highGrowth = [
    { city: 'São Paulo, SP', searchKey: 'São Paulo', growth: '+12.4%' },
    { city: 'Rio de Janeiro, RJ', searchKey: 'Rio de Janeiro', growth: '+10.8%' },
    { city: 'Belo Horizonte, MG', searchKey: 'Belo Horizonte', growth: '+9.5%' },
    { city: 'Salvador, BA', searchKey: 'Salvador', growth: '+8.2%' },
    { city: 'Fortaleza, CE', searchKey: 'Fortaleza', growth: '+7.9%' },
  ];

  const lowGrowth = [
    { city: 'Curitiba, PR', searchKey: 'Curitiba', growth: '-5.2%' },
    { city: 'Porto Alegre, RS', searchKey: 'Porto Alegre', growth: '-4.8%' },
    { city: 'Florianópolis, SC', searchKey: 'Florianópolis', growth: '-4.1%' },
    { city: 'Vitória, ES', searchKey: 'Vitória', growth: '-3.5%' },
    { city: 'Goiânia, GO', searchKey: 'Goiânia', growth: '-2.9%' },
  ];

  const selectCity = (cityName: string) => {
    setSearchTerm(cityName);
    setActiveQuery(cityName);
    searchBoxRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveQuery(searchTerm.trim());
  };

  const rawQuery = normalizeText(activeQuery);
  const queryTokens = rawQuery.replace(/,/g, ' ').split(/\s+/).filter(Boolean);
  const filteredAgencies = queryTokens.length
    ? MOCK_AGENCIES.filter((ag) => {
        const ufNorm = normalizeText(ag.uf);
        const estadoNorm = normalizeText(ag.estado_nome);
        const municipioNorm = normalizeText(ag.nome_municipio);
        const searchable = normalizeText(
          `${ag.nome_municipio} ${ag.uf} ${ag.estado_nome} ${ag.regiao} ${ag.bairro} ${ag.endereco}`
        );
        return queryTokens.every((token) =>
          token.length <= 2
            ? ufNorm === token || estadoNorm.startsWith(token) || municipioNorm.startsWith(token)
            : searchable.includes(token)
        );
      })
    : MOCK_AGENCIES.slice(0, 8);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-12">
      <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm hover:shadow-xl transition-all group">
        <div className="flex items-center justify-between mb-8">
          <h3 className="text-xl font-black text-slate-900 flex items-center gap-3 uppercase italic tracking-tighter">
            <div className="p-2 bg-rose-100 rounded-xl">
              <TrendingUp className="text-rose-600" size={24} />
            </div>
            Maiores Crescimentos
          </h3>
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Clique para consultar</span>
        </div>
        <div className="space-y-3">
          {highGrowth.map((item, idx) => (
            <motion.button
              type="button"
              key={idx}
              whileHover={{ x: 6 }}
              onClick={() => selectCity(item.searchKey)}
              className="w-full flex items-center justify-between p-5 bg-slate-50 rounded-2xl border border-slate-100 hover:bg-rose-50 hover:border-rose-200 transition-all cursor-pointer text-left"
            >
              <div className="flex items-center gap-4">
                <span className="w-8 h-8 flex items-center justify-center bg-white rounded-lg text-xs font-black text-slate-400 border border-slate-200">{idx + 1}</span>
                <span className="font-bold text-slate-700">{item.city}</span>
              </div>
              <div className="flex items-center gap-2">
                <TrendingUp size={16} className="text-rose-600" />
                <span className="font-black text-rose-600 text-lg tabular-nums">{item.growth}</span>
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm hover:shadow-xl transition-all group">
        <div className="flex items-center justify-between mb-8">
          <h3 className="text-xl font-black text-slate-900 flex items-center gap-3 uppercase italic tracking-tighter">
            <div className="p-2 bg-emerald-100 rounded-xl">
              <TrendingDown className="text-emerald-600" size={24} />
            </div>
            Melhores Desempenhos
          </h3>
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Clique para consultar</span>
        </div>
        <div className="space-y-3">
          {lowGrowth.map((item, idx) => (
            <motion.button
              type="button"
              key={idx}
              whileHover={{ x: 6 }}
              onClick={() => selectCity(item.searchKey)}
              className="w-full flex items-center justify-between p-5 bg-slate-50 rounded-2xl border border-slate-100 hover:bg-emerald-50 hover:border-emerald-200 transition-all cursor-pointer text-left"
            >
              <div className="flex items-center gap-4">
                <span className="w-8 h-8 flex items-center justify-center bg-white rounded-lg text-xs font-black text-slate-400 border border-slate-200">{idx + 1}</span>
                <span className="font-bold text-slate-700">{item.city}</span>
              </div>
              <div className="flex items-center gap-2">
                <TrendingDown size={16} className="text-emerald-600" />
                <span className="font-black text-emerald-600 text-lg tabular-nums">{item.growth}</span>
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* CONSULTA POR CIDADE E AGÊNCIAS */}
      <div ref={searchBoxRef} className="lg:col-span-2 bg-[#003366] p-8 md:p-10 rounded-[2.5rem] shadow-2xl text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-400/10 blur-[100px] rounded-full -mr-32 -mt-32" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-400/10 blur-[100px] rounded-full -ml-32 -mb-32" />

        <div className="max-w-4xl mx-auto space-y-6 relative z-10">
          <div className="text-center space-y-3">
            <h3 className="text-2xl md:text-4xl font-black italic uppercase tracking-tighter">Pesquise sua Cidade, Estado ou Região</h3>
            <div className="h-1.5 w-24 bg-amber-400 mx-auto rounded-full" />
            <p className="text-blue-100 text-sm md:text-base font-medium">
              Consulte unidades reais do INSS por município, estado ou região e compare o tempo estimado com o prazo legal de 45 dias.
            </p>
          </div>

          <form onSubmit={handleSearchSubmit} className="relative flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-white/40" size={20} />
              <input
                type="text"
                placeholder="Ex: Paraíba, Nordeste, João Pessoa, Recife, São Paulo..."
                className="w-full pl-14 pr-5 py-4 rounded-2xl bg-white/10 border border-white/20 text-white placeholder:text-white/40 focus:outline-none focus:ring-4 focus:ring-amber-400/50 transition-all text-base font-bold"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button
              type="submit"
              className="px-8 py-4 bg-amber-400 text-[#003366] font-black rounded-2xl hover:bg-amber-300 transition-all shadow-lg shadow-amber-400/20 text-sm uppercase tracking-widest cursor-pointer shrink-0"
            >
              Consultar
            </button>
          </form>

          {/* Atalhos rápidos */}
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-blue-200">
            <span className="text-blue-300/70 font-semibold">Consultas rápidas:</span>
            {['Paraíba', 'Nordeste', 'Recife', 'Salvador', 'São Paulo', 'Rio de Janeiro', 'Curitiba'].map((city) => (
              <button
                type="button"
                key={city}
                onClick={() => selectCity(city)}
                className={`font-semibold hover:text-amber-300 hover:underline cursor-pointer ${
                  normalizeText(activeQuery) === normalizeText(city) ? 'text-amber-300 underline' : ''
                }`}
              >
                {city}
              </button>
            ))}
          </div>

          {/* Tabela/Lista de Resultados das Agências */}
          <div className="bg-white/10 border border-white/15 rounded-2xl overflow-hidden backdrop-blur-sm">
            <div className="px-5 py-3 bg-white/5 border-b border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-white">
                {activeQuery
                  ? `Agências encontradas para "${activeQuery}" (${filteredAgencies.length})`
                  : `Principais agências de referência (${filteredAgencies.length})`}
              </span>
              <span className="text-blue-200/80">
                Unidades reais de referência · Tempos estimados (Dataprev sem API pública por agência)
              </span>
            </div>

            {filteredAgencies.length > 0 ? (
              <div className="divide-y divide-white/10">
                {filteredAgencies.map((ag) => {
                  const isOverdue = ag.tempo_medio_dias > PRAZO_LEGAL_DIAS;
                  return (
                    <div
                      key={ag.cod_agencia}
                      className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-white/5 transition-colors"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm font-bold text-white">
                          <span>APS {ag.bairro}</span>
                          <span aria-hidden="true" className="text-white/40">·</span>
                          <span className="text-blue-200 font-medium">
                            {ag.nome_municipio}, {ag.estado_nome} ({ag.uf})
                          </span>
                          <span aria-hidden="true" className="text-white/40">·</span>
                          <span className="text-xs text-amber-300/90 font-semibold">{ag.regiao}</span>
                        </div>
                        <p className="text-xs text-blue-100/80">
                          {ag.endereco}
                        </p>
                        <p className="text-[11px] text-blue-200/70 font-mono tabular-nums">
                          Cód. {ag.cod_agencia} · {ag.qtd_pendente.toLocaleString('pt-BR')} pedidos pendentes (est.)
                        </p>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-4">
                        <div className="text-left sm:text-right">
                          <span
                            className={`text-sm font-black font-mono tabular-nums block ${
                              isOverdue ? 'text-amber-300' : 'text-emerald-300'
                            }`}
                          >
                            {ag.tempo_medio_dias} dias
                          </span>
                          <span className="text-[11px] text-blue-200/80">
                            {isOverdue ? 'Acima do prazo legal' : 'Dentro do prazo (45d)'}
                          </span>
                        </div>
                        <a
                          href={`https://www.google.com/maps/search/${encodeURIComponent(
                            `Agencia INSS ${ag.endereco} ${ag.nome_municipio} ${ag.uf}`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-2 bg-white/10 hover:bg-amber-400 hover:text-[#003366] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors shrink-0"
                        >
                          <MapPin size={13} />
                          <span>Mapa</span>
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-8 text-center space-y-3">
                <p className="text-sm font-semibold text-blue-100">
                  Nenhuma agência encontrada na base local para &ldquo;{activeQuery}&rdquo;.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => selectCity('')}
                    className="px-4 py-2 bg-white/15 hover:bg-white/25 text-white rounded-xl text-xs font-bold cursor-pointer"
                  >
                    Limpar busca
                  </button>
                  <a
                    href={`https://www.google.com/maps/search/${encodeURIComponent(`Agencia INSS ${activeQuery}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 bg-amber-400 text-[#003366] rounded-xl text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <span>Buscar no Google Maps</span>
                    <ExternalLink size={12} />
                  </a>
                  <a
                    href="https://www.gov.br/inss/pt-br/canais_atendimento"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 bg-white/15 hover:bg-white/25 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <span>Canais oficiais INSS</span>
                    <ExternalLink size={12} />
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};


const PROJECT_PUBLIC_URL = 'https://rodrigomenezesdev.github.io/monitor-inss-transparencia/';
const PROJECT_PUBLIC_DOMAIN = 'rodrigomenezesdev.github.io/monitor-inss-transparencia/';
const DATA_REVISION_STAMP = 'Atualizado em: 18/12/2026 — Dados sujeitos a revisão oficial';

// --- Componente de Card de Estatística ---
const StatCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  complementaryLabel,
  complementaryTone = 'navy',
  isVerificationState = false,
  actionLink,
  sourceLabel,
  sourceUrl,
}: {
  title: string;
  value: string | number;
  subtitle: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  complementaryLabel?: string;
  complementaryTone?: 'emerald' | 'amber' | 'navy';
  isVerificationState?: boolean;
  actionLink?: { label: string; url: string };
  sourceLabel?: string;
  sourceUrl?: string;
}) => {
  const toneClasses =
    complementaryTone === 'emerald'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
      : complementaryTone === 'amber'
        ? 'bg-amber-50 text-amber-800 border-amber-200'
        : 'bg-blue-50 text-[#003366] border-blue-200';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all relative flex flex-col justify-between min-h-[210px]"
    >
      <div className="flex flex-wrap justify-between items-start gap-2 mb-4">
        <div className="p-2 bg-slate-50 text-[#003366] rounded-xl shadow-sm border border-slate-100 shrink-0">
          <Icon size={20} />
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2">
          {complementaryLabel && (
            <span
              className={`inline-flex items-center px-2.5 py-1 rounded-md border text-[11px] font-bold tabular-nums ${toneClasses}`}
            >
              {complementaryLabel}
            </span>
          )}
          {actionLink && (
            <a
              href={actionLink.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-lg hover:bg-emerald-600 hover:text-white transition-all border border-emerald-100 shadow-sm"
            >
              <MapPin size={14} />
              <span className="text-[10px] font-bold uppercase tracking-tight">{actionLink.label}</span>
            </a>
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        <h3 className="text-[11px] font-bold text-slate-500 uppercase tracking-widest leading-snug">{title}</h3>
        <div className="flex items-baseline gap-2">
          <span
            className={`font-black tracking-tighter tabular-nums ${
              isVerificationState
                ? 'text-lg sm:text-xl text-[#003366] leading-tight'
                : 'text-3xl sm:text-[32px] text-slate-900'
            }`}
          >
            {value}
          </span>
        </div>
        <p className="text-xs text-slate-500 font-medium leading-relaxed">{subtitle}</p>
      </div>

      <div className="pt-3 mt-4 border-t border-slate-100 space-y-2">
        {sourceLabel && sourceUrl && (
          <div className="flex items-start justify-between gap-2">
            <span className="text-[11px] text-slate-400 font-medium shrink-0">Fonte:</span>
            <a
              href={sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[11px] font-bold text-[#003366] hover:text-[#0056b3] hover:underline flex items-center gap-1 text-right"
              title={`Abrir fonte: ${sourceLabel}`}
            >
              <span className="break-words">{sourceLabel}</span>
              <ExternalLink size={11} className="shrink-0" />
            </a>
          </div>
        )}
        <p className="text-[10px] font-semibold text-slate-500 bg-slate-50 border border-slate-100 rounded-lg px-2.5 py-1.5 leading-snug">
          {DATA_REVISION_STAMP}
        </p>
      </div>
    </motion.div>
  );
};

const SobreAppSection = ({ onNavigate }: { onNavigate: (tab: 'dashboard' | 'impostometro') => void }) => {
  const recursos = [
    {
      icon: Clock,
      titulo: 'Acompanhamento da fila do INSS',
      texto:
        'Exibe informações e cobertura da imprensa sobre tempos médios de espera e volume de pedidos em análise.',
    },
    {
      icon: MapPin,
      titulo: 'Consulta de agências e estimativas regionais',
      texto:
        'Permite pesquisar agências por cidade, estado (UF) ou região — incluindo estados do Nordeste, Norte e Centro-Oeste — exibindo endereços reais e esclarecendo quando os dados de espera/fila são estimativas regionais baseadas no padrão Dataprev.',
    },
    {
      icon: ExternalLink,
      titulo: 'Fontes oficiais e transparência',
      texto:
        'Disponibiliza atalhos para bases oficiais e dados abertos (como painéis estatísticos da Previdência Social, dados abertos do INSS e canais de atendimento), além das áreas Painel Geral e Impostômetro 2026.',
    },
  ];

  const atalhosOficiais = [
    {
      label: 'Painéis Estatísticos — Previdência Social',
      url: 'https://www.gov.br/previdencia/pt-br/assuntos/previdencia-social/paineis-estatisticos',
    },
    {
      label: 'Dados Abertos do INSS',
      url: 'https://www.gov.br/inss/pt-br/acesso-a-informacao/dados-abertos',
    },
    {
      label: 'Canais de Atendimento INSS',
      url: 'https://www.gov.br/inss/pt-br/canais_atendimento',
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      {/* Cabeçalho principal azul e amarelo */}
      <div className="bg-[#003366] p-6 sm:p-8 md:p-12 rounded-[2rem] md:rounded-[2.5rem] shadow-2xl text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-72 h-72 bg-amber-400/15 blur-[100px] rounded-full -mr-32 -mt-32" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-400/10 blur-[100px] rounded-full -ml-32 -mb-32" />

        <div className="relative z-10 max-w-4xl space-y-5">
          <div className="inline-flex items-center gap-2.5 px-4 py-2 bg-[#ffcc00] text-[#003366] rounded-xl font-black text-xs uppercase tracking-widest shadow-md">
            <Info size={16} />
            <span>Sobre o App</span>
          </div>

          <h2 className="text-2xl md:text-4xl font-black italic uppercase tracking-tighter leading-tight">
            Objetivo do Aplicativo
          </h2>
          <div className="h-1.5 w-24 bg-[#ffcc00] rounded-full" />

          <p className="text-blue-50 text-base md:text-lg font-medium leading-relaxed">
            O <strong className="text-[#ffcc00] font-black">Monitor INSS: Transparência</strong> é um painel de
            transparência e acompanhamento da fila e do atendimento do INSS, reunindo informações e notícias
            atualizadas sobre o tema.
          </p>

          <div className="pt-2 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="px-6 py-3 bg-[#ffcc00] text-[#003366] font-black rounded-xl hover:bg-amber-300 transition-all shadow-lg text-xs uppercase tracking-widest inline-flex items-center gap-2 cursor-pointer"
            >
              <LayoutDashboard size={16} />
              <span>Painel Geral</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('impostometro')}
              className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white border border-white/20 font-black rounded-xl transition-all text-xs uppercase tracking-widest inline-flex items-center gap-2 cursor-pointer"
            >
              <TrendingUp size={16} className="text-[#ffcc00]" />
              <span>Impostômetro 2026</span>
            </button>
          </div>
        </div>
      </div>

      {/* Diferença entre Estoque Pendente e Fluxo Mensal */}
      <div className="bg-white p-6 sm:p-8 md:p-10 rounded-[2rem] md:rounded-[2.5rem] border border-slate-200 shadow-sm space-y-6">
        <div className="space-y-2">
          <h3 className="text-xl md:text-2xl font-black text-[#003366] uppercase italic tracking-tighter">
            Estoque Pendente vs. Fluxo Mensal: entenda a diferença
          </h3>
          <div className="h-1 w-16 bg-[#ffcc00] rounded-full" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl bg-[#003366] text-white space-y-2.5">
            <span className="inline-block px-2.5 py-1 rounded-md bg-[#ffcc00] text-[#003366] text-[11px] font-black uppercase tracking-wider">
              Estoque Pendente · 1,231 Mi
            </span>
            <h4 className="font-black text-lg text-white">Fila Nacional (Pedidos em Análise)</h4>
            <p className="text-sm text-blue-100 leading-relaxed">
              É o total acumulado de requerimentos que ainda aguardam conclusão ou resposta do INSS em determinado momento
              (referência nov/2026, com tempo médio de <strong className="text-[#ffcc00]">21 dias</strong> no balanço de
              dez/2026 da Agência Brasil / CNPS).
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
            <span className="inline-block px-2.5 py-1 rounded-md bg-[#003366] text-[#ffcc00] text-[11px] font-black uppercase tracking-wider">
              Fluxo Mensal · 1,3 Mi / mês
            </span>
            <h4 className="font-black text-lg text-[#003366]">Novos Requerimentos por Mês</h4>
            <p className="text-sm text-slate-600 leading-relaxed">
              Representa o volume médio mensal de novos pedidos que chegam todos os meses ao INSS (Ministério da Previdência / Gov.br).
              Portanto, <strong className="text-slate-900">1,3 Mi</strong> mede a entrada mensal contínua de solicitações, e não uma meta estática da fila.
            </p>
          </div>
        </div>

        <p className="text-xs text-slate-500 font-medium">
          {DATA_REVISION_STAMP} · Rede de Agências Ativas exibida como &ldquo;A confirmar / dado legado&rdquo; até validação oficial no portal gov.br/inss.
        </p>
      </div>

      {/* Principais recursos */}
      <div className="bg-white p-6 sm:p-8 md:p-10 rounded-[2rem] md:rounded-[2.5rem] border border-slate-200 shadow-sm space-y-6">
        <div className="space-y-2">
          <h3 className="text-xl md:text-2xl font-black text-[#003366] uppercase italic tracking-tighter">
            Principais recursos
          </h3>
          <div className="h-1 w-16 bg-[#ffcc00] rounded-full" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {recursos.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.titulo}
                className="p-6 rounded-2xl bg-slate-50 border border-slate-200/80 hover:border-[#003366]/30 hover:shadow-md transition-all flex flex-col gap-4"
              >
                <div className="w-11 h-11 rounded-xl bg-[#003366] text-[#ffcc00] flex items-center justify-center shadow-sm shrink-0">
                  <Icon size={20} />
                </div>
                <div className="space-y-2">
                  <h4 className="font-black text-[#003366] text-base leading-snug">
                    {item.titulo}
                  </h4>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {item.texto}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Fontes oficiais rápidas */}
      <div className="bg-[#003366] p-6 md:p-8 rounded-[2rem] text-white flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <p className="text-xs font-black uppercase tracking-widest text-[#ffcc00]">
            Acesso direto às fontes públicas
          </p>
          <p className="text-sm text-blue-100">
            Consulte diretamente os portais oficiais da Previdência Social e do INSS.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {atalhosOficiais.map((link) => (
            <a
              key={link.url}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 bg-white/10 hover:bg-[#ffcc00] hover:text-[#003366] text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors border border-white/15"
            >
              <span>{link.label}</span>
              <ExternalLink size={12} />
            </a>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

export default function App() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'impostometro' | 'sobre'>('dashboard');
  const [copiedLink, setCopiedLink] = useState(false);

  const handleCopyLink = useCallback(async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(PROJECT_PUBLIC_URL);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = PROJECT_PUBLIC_URL;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2600);
    } catch {
      // Silencioso caso o navegador bloqueie acesso à área de transferência
    }
  }, []);

  const sidebarNavContent = (
    <>
      <div className="p-6 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3">
          <Activity className="text-[#ffcc00]" size={32} />
          <h1 className="font-black text-xl italic uppercase tracking-tighter">
            Monitor <span className="block text-[10px] text-blue-300 tracking-widest uppercase font-bold">Transparência</span>
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setIsMenuOpen(false)}
          aria-label="Fechar menu"
          className="md:hidden p-2 rounded-lg bg-white/10 text-white hover:bg-white/20 cursor-pointer"
        >
          <X size={20} />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-6 space-y-2">
        <button
          type="button"
          onClick={() => { setActiveTab('dashboard'); setIsMenuOpen(false); }}
          className={`w-full flex items-center gap-4 p-4 rounded-xl font-black transition-all cursor-pointer ${activeTab === 'dashboard' ? 'bg-[#ffcc00] text-[#003366] shadow-lg scale-[1.02]' : 'text-blue-100 hover:bg-white/5'}`}
        >
          <LayoutDashboard size={20} /> Painel Geral
        </button>
        <button
          type="button"
          onClick={() => { setActiveTab('impostometro'); setIsMenuOpen(false); }}
          className={`w-full flex items-center gap-4 p-4 rounded-xl font-black transition-all cursor-pointer ${activeTab === 'impostometro' ? 'bg-[#ffcc00] text-[#003366] shadow-lg scale-[1.02]' : 'text-blue-100 hover:bg-white/5'}`}
        >
          <TrendingUp size={20} /> Impostômetro 2026
        </button>
        <button
          type="button"
          onClick={() => { setActiveTab('sobre'); setIsMenuOpen(false); }}
          className={`w-full flex items-center gap-4 p-4 rounded-xl font-black transition-all cursor-pointer ${activeTab === 'sobre' ? 'bg-[#ffcc00] text-[#003366] shadow-lg scale-[1.02]' : 'text-blue-100 hover:bg-white/5'}`}
        >
          <Info size={20} /> Sobre o App
        </button>
      </nav>

      <div className="p-5 border-t border-white/10 text-center shrink-0 bg-[#002b55] space-y-2.5">
        <p className="text-[10px] text-blue-200/40 uppercase font-bold italic tracking-widest">Idealizado por</p>
        <div className="bg-white/5 py-2.5 px-3 rounded-xl font-bold italic text-sm text-white border border-white/5 uppercase tracking-tighter">
          Rodrigo Morais de Menezes
        </div>
        <a
          href={PROJECT_PUBLIC_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-1.5 text-[11px] font-semibold text-[#ffcc00] hover:underline break-all leading-snug"
        >
          <span>{PROJECT_PUBLIC_DOMAIN}</span>
          <ExternalLink size={11} className="shrink-0" />
        </a>
      </div>
    </>
  );

  return (
    <div className="min-h-[100dvh] md:h-[100dvh] w-full max-w-full bg-slate-50 flex flex-col md:flex-row font-sans overflow-x-hidden md:overflow-hidden">
      
      {/* HEADER MOBILE */}
      <div className="md:hidden bg-[#003366] text-white px-4 py-3.5 flex items-center justify-between gap-2 shrink-0 z-50 shadow-lg sticky top-0">
        <div className="flex items-center min-w-0">
          <button
            type="button"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Abrir menu"
            className="p-2 bg-white/10 rounded-lg mr-3 cursor-pointer shrink-0"
          >
            {isMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
          <div className="flex items-center gap-2 min-w-0">
            <Activity className="text-[#ffcc00] shrink-0" size={22} />
            <span className="font-black uppercase tracking-tighter text-sm sm:text-base truncate">Monitor INSS</span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => { setActiveTab('sobre'); setIsMenuOpen(false); }}
          aria-label="Sobre o App"
          className={`px-3 py-2 rounded-lg flex items-center gap-1.5 text-xs font-black transition-colors cursor-pointer shrink-0 ${
            activeTab === 'sobre' ? 'bg-[#ffcc00] text-[#003366]' : 'bg-white/10 text-blue-100 hover:bg-white/20'
          }`}
        >
          <Info size={16} />
          <span>Sobre o App</span>
        </button>
      </div>

      {/* SIDEBAR DESKTOP SEMPRE VISÍVEL EM >= MD */}
      <aside className="hidden md:flex w-72 bg-[#003366] text-white flex-col shrink-0 h-full overflow-hidden">
        {sidebarNavContent}
      </aside>

      {/* DRAWER MOBILE */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMenuOpen(false)}
              className="fixed inset-0 bg-slate-900/50 z-40 md:hidden"
            />
            <motion.aside
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: 'tween', duration: 0.2 }}
              className="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] bg-[#003366] text-white flex flex-col md:hidden shadow-2xl h-full overflow-hidden"
            >
              {sidebarNavContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* CONTEÚDO PRINCIPAL */}
      <main className="flex-1 min-w-0 p-4 sm:p-5 md:p-8 overflow-y-auto overflow-x-hidden bg-slate-50 scroll-smooth">
        <div className="max-w-7xl mx-auto space-y-6 md:space-y-8">

          {/* CABEÇALHO EXTERNO / DOMÍNIO OFICIAL DO PROJETO + COPIAR LINK */}
          <header className="bg-white px-4 sm:px-6 py-3.5 rounded-2xl border border-slate-200 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="text-xs font-black uppercase tracking-wider text-[#003366]">
                Monitor INSS: Transparência
              </span>
              <span className="text-[11px] font-semibold text-slate-500">
                Referência: Dezembro/2026
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3">
              <a
                href={PROJECT_PUBLIC_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-[#003366] hover:text-[#0056b3] hover:underline inline-flex items-start sm:items-center gap-1.5 break-all leading-snug"
              >
                <Globe size={14} className="shrink-0 mt-0.5 sm:mt-0 text-[#003366]" />
                <span>{PROJECT_PUBLIC_DOMAIN}</span>
                <ExternalLink size={12} className="shrink-0 mt-0.5 sm:mt-0" />
              </a>

              <button
                type="button"
                onClick={handleCopyLink}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer shrink-0 border ${
                  copiedLink
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-[#003366] hover:bg-[#002852] text-[#ffcc00] border-[#003366]'
                }`}
              >
                {copiedLink ? <Check size={14} /> : <Copy size={14} />}
                <span>{copiedLink ? 'Link copiado!' : 'Copiar link do App'}</span>
              </button>
            </div>
          </header>

          {activeTab === 'dashboard' && (
            <>
              {/* GRID DE CARDS COM DADOS DEZ/2026 E FONTES OFICIAIS */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
                <StatCard
                  title="Fila Nacional (Estoque Pendente)"
                  value="1,231 Mi"
                  subtitle="Requerimentos pendentes (ref. nov/2026)"
                  icon={Users}
                  complementaryLabel="Tempo médio: 21 dias"
                  complementaryTone="emerald"
                  sourceLabel="Agência Brasil / CNPS (balanço dez/2026)"
                  sourceUrl="https://agenciabrasil.ebc.com.br/"
                />
                <StatCard
                  title="Fluxo Mensal de Pedidos"
                  value="1,3 Mi"
                  subtitle="Volume médio mensal de novos requerimentos"
                  icon={Clock}
                  complementaryLabel="Entradas mensais"
                  complementaryTone="navy"
                  sourceLabel="Ministério da Previdência / Gov.br"
                  sourceUrl="https://www.gov.br/previdencia/pt-br"
                />
                <StatCard
                  title="Agências Ativas"
                  value="Verificar em gov.br/inss"
                  subtitle="Dado legado (1.583) aguardando validação oficial no portal do INSS"
                  icon={MapPin}
                  isVerificationState
                  complementaryLabel="A confirmar / dado legado"
                  complementaryTone="amber"
                  actionLink={{
                    label: 'Ver Mapa',
                    url: 'https://www.google.com/maps/search/agencia+inss',
                  }}
                  sourceLabel="Portal gov.br/inss"
                  sourceUrl="https://www.gov.br/inss/pt-br/canais_atendimento"
                />
              </div>

              {/* RANKING E BUSCA DE CIDADES */}
              <RankingSection />

              {/* GRÁFICOS DE TRANSPARÊNCIA E DIREITOS DO SEGURADO */}
              <InssAnalyticsSection />

              {/* MATÉRIAS ATUALIZADAS DA IMPRENSA SOBRE O INSS */}
              <LivePressHighlightCard />
            </>
          )}

          {activeTab === 'impostometro' && <ImpostometroSection />}

          {activeTab === 'sobre' && (
            <SobreAppSection onNavigate={(tab) => setActiveTab(tab)} />
          )}

          {/* RODAPÉ TRANSPARENTE COM LINK OFICIAL E BOTÃO COPIAR */}
          <footer className="bg-white px-5 py-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-600">
            <div className="space-y-1">
              <p className="font-bold text-[#003366]">{DATA_REVISION_STAMP}</p>
              <a
                href={PROJECT_PUBLIC_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-slate-600 hover:text-[#003366] hover:underline inline-flex items-center gap-1 break-all"
              >
                <span>{PROJECT_PUBLIC_URL}</span>
                <ExternalLink size={11} className="shrink-0" />
              </a>
            </div>
            <button
              type="button"
              onClick={handleCopyLink}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer shrink-0 border ${
                copiedLink
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-slate-100 hover:bg-[#003366] hover:text-[#ffcc00] text-[#003366] border-slate-200'
              }`}
            >
              {copiedLink ? <Check size={14} /> : <Copy size={14} />}
              <span>{copiedLink ? 'Link copiado!' : 'Copiar link do App'}</span>
            </button>
          </footer>

        </div>
      </main>

      {/* AVISO FLUTUANTE AO COPIAR LINK */}
      <AnimatePresence>
        {copiedLink && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            role="status"
            aria-live="polite"
            className="fixed bottom-5 right-5 z-50 bg-[#003366] text-[#ffcc00] px-4 py-2.5 rounded-xl shadow-xl border border-[#ffcc00]/40 text-xs font-black flex items-center gap-2"
          >
            <Check size={15} />
            <span>Link copiado!</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}