import React, { useState, useEffect, useRef } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Calendar,
  MapPin,
  TrendingUp,
  ChevronDown,
  RefreshCw,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import skylineBg from '../assets/images/impostometro_skyline_bg_1797532027663.jpg';

const SKYLINE_BG = skylineBg;

// Dados oficiais calibrados a partir do Impostômetro (ACSP/IBPT) para 17/12/2026
// Âncora: 2026-12-17T00:00:00 (Brasília UTC-3) -> Valor base R$ 3.934.121.096.560,14 | Incremento R$ 145.455,7576 / seg
const ANCHOR_MIDNIGHT_MS = new Date('2026-12-17T03:00:00.000Z').getTime();
const BASE_VALUE_AT_MIDNIGHT = 3934121096560.14;
const INCREMENT_PER_SECOND = 145455.7576;

const CURIOSIDADES = [
  {
    prefix: 'Com esse dinheiro você poderia comprar',
    suffix: 'unidades do carro VW Gol Trendline 1.0.',
    unitValue: 36630.0,
  },
  {
    prefix: 'Com esse dinheiro você poderia comprar',
    suffix: 'Cestas Básicas.',
    unitValue: 435.51,
  },
  {
    prefix: 'Com esse dinheiro você poderia comprar',
    suffix: 'Apartamentos de 3 quartos, 110m², no Morumbi (São Paulo-SP).',
    unitValue: 628000.0,
  },
  {
    prefix: 'Com esse dinheiro você poderia comprar',
    suffix: 'unidades do carro Fiat Mobi 1.0.',
    unitValue: 30990.0,
  },
  {
    prefix: 'Aplicado na poupança esse dinheiro renderia de juros R$',
    suffix: 'por dia.',
    unitValue: 5164.41,
  },
  {
    prefix: 'Com esse dinheiro você poderia receber 10 salários mínimos por mês durante',
    suffix: 'anos.',
    unitValue: 112440.0,
  },
];

const DIAS_TRABALHADOS = [
  { ano: '2010', dias: 148 },
  { ano: '2011', dias: 149 },
  { ano: '2012', dias: 150 },
  { ano: '2013', dias: 150 },
  { ano: '2014', dias: 151 },
  { ano: '2015', dias: 151 },
  { ano: '2016', dias: 153 },
  { ano: '2017', dias: 153 },
  { ano: '2018', dias: 153 },
  { ano: '2019', dias: 153 },
  { ano: '2020', dias: 151 },
  { ano: '2021', dias: 149 },
  { ano: '2022', dias: 149 },
  { ano: '2023', dias: 147 },
  { ano: '2024', dias: 149 },
];

const ESTADOS_DATA = [
  { uf: 'SP', nome: 'São Paulo', share: 0.3739, federal: 67.2, estadual: 26.4, municipal: 6.4 },
  { uf: 'RJ', nome: 'Rio de Janeiro', share: 0.1380, federal: 71.5, estadual: 22.8, municipal: 5.7 },
  { uf: 'MG', nome: 'Minas Gerais', share: 0.0942, federal: 62.1, estadual: 31.9, municipal: 6.0 },
  { uf: 'RS', nome: 'Rio Grande do Sul', share: 0.0645, federal: 61.8, estadual: 32.5, municipal: 5.7 },
  { uf: 'PR', nome: 'Paraná', share: 0.0592, federal: 60.4, estadual: 33.8, municipal: 5.8 },
  { uf: 'BA', nome: 'Bahia', share: 0.0415, federal: 58.9, estadual: 34.7, municipal: 6.4 },
  { uf: 'SC', nome: 'Santa Catarina', share: 0.0388, federal: 60.2, estadual: 34.1, municipal: 5.7 },
  { uf: 'DF', nome: 'Distrito Federal', share: 0.0345, federal: 79.4, estadual: 20.6, municipal: 0.0 },
  { uf: 'GO', nome: 'Goiás', share: 0.0275, federal: 59.1, estadual: 35.2, municipal: 5.7 },
  { uf: 'PE', nome: 'Pernambuco', share: 0.0260, federal: 57.6, estadual: 36.1, municipal: 6.3 },
];

const CATEGORIAS_TRIBUTOS = [
  { nome: 'ICMS', esfera: 'Estadual', share: 0.218, cor: 'bg-[#188bde]' },
  { nome: 'Imposto de Renda (IRPF / IRPJ)', esfera: 'Federal', share: 0.205, cor: 'bg-[#4bb3ff]' },
  { nome: 'INSS / Previdência Social', esfera: 'Federal', share: 0.186, cor: 'bg-[#4bb3ff]' },
  { nome: 'COFINS', esfera: 'Federal', share: 0.104, cor: 'bg-[#4bb3ff]' },
  { nome: 'CSLL', esfera: 'Federal', share: 0.052, cor: 'bg-[#4bb3ff]' },
  { nome: 'ISS', esfera: 'Municipal', share: 0.041, cor: 'bg-[#2b649c]' },
  { nome: 'PIS / PASEP', esfera: 'Federal', share: 0.034, cor: 'bg-[#4bb3ff]' },
  { nome: 'IPI', esfera: 'Federal', share: 0.028, cor: 'bg-[#4bb3ff]' },
  { nome: 'IPVA / IPTU / Outros', esfera: 'Estadual / Municipal', share: 0.132, cor: 'bg-[#24817d]' },
];

const parseBrDate = (str: string): Date | null => {
  const parts = str.split('/');
  if (parts.length !== 3) return null;
  const d = parseInt(parts[0], 10);
  const m = parseInt(parts[1], 10) - 1;
  const y = parseInt(parts[2], 10);
  if (isNaN(d) || isNaN(m) || isNaN(y) || y < 2000 || y > 2030) return null;
  const date = new Date(y, m, d);
  return date.getDate() === d && date.getMonth() === m ? date : null;
};

const formatCurrency = (val: number) =>
  val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const formatInteger = (val: number) =>
  Math.floor(val).toLocaleString('pt-BR');

// Dígito estilo painel mecânico / FlipClock oficial do Impostômetro (#333 com texto metálico claro)
const FlipDigit: React.FC<{ digit: string; size?: 'lg' | 'md' }> = ({ digit, size = 'lg' }) => {
  const sizeClasses =
    size === 'lg'
      ? 'w-7 h-11 sm:w-9 sm:h-14 md:w-12 md:h-[72px] lg:w-[54px] lg:h-[82px] text-2xl sm:text-4xl md:text-5xl lg:text-[58px]'
      : 'w-6 h-10 sm:w-8 sm:h-12 md:w-10 md:h-14 text-xl sm:text-2xl md:text-4xl';

  return (
    <div
      className={`${sizeClasses} bg-gradient-to-b from-[#3d3d3d] via-[#2e2e2e] to-[#232323] rounded-[4px] border border-black/60 shadow-[0_2px_5px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.08)] flex items-center justify-center relative overflow-hidden select-none shrink-0`}
    >
      {/* Linha horizontal central característica de placar flip */}
      <div className="absolute inset-x-0 top-1/2 h-px bg-black/50 z-10 pointer-events-none" />
      <div className="absolute inset-x-0 top-[calc(50%+1px)] h-px bg-white/5 z-10 pointer-events-none" />

      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={digit}
          initial={{ y: '65%', opacity: 0.4 }}
          animate={{ y: '0%', opacity: 1 }}
          exit={{ y: '-65%', opacity: 0.4 }}
          transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          className="font-sans font-bold text-[#dcdcdc] tabular-nums leading-none tracking-tight drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]"
          style={{ fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif' }}
        >
          {digit}
        </motion.span>
      </AnimatePresence>
    </div>
  );
};

const formatTodayBr = () => {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
};

export const ImpostometroSection: React.FC = () => {
  const [dataInicial, setDataInicial] = useState('01/01/2026');
  const [dataFinal, setDataFinal] = useState(() => formatTodayBr());
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [isLiveSource, setIsLiveSource] = useState(false);

  const [brasilAnchor, setBrasilAnchor] = useState(() => {
    const elapsedSec = Math.max(0, (Date.now() - ANCHOR_MIDNIGHT_MS) / 1000);
    return {
      baseAtFetch: BASE_VALUE_AT_MIDNIGHT + elapsedSec * INCREMENT_PER_SECOND,
      fetchedAtMs: Date.now(),
      incrementPerSec: INCREMENT_PER_SECOND,
    };
  });

  const [estadoAnchor, setEstadoAnchor] = useState<{
    uf: string;
    baseAtFetch: number;
    fetchedAtMs: number;
    incrementPerSec: number;
  } | null>(null);

  const [totalTaxes, setTotalTaxes] = useState(brasilAnchor.baseAtFetch);
  const [estadoTaxes, setEstadoTaxes] = useState(() => brasilAnchor.baseAtFetch * 0.3739);

  const [curiosidadeIdx, setCuriosidadeIdx] = useState(0);
  const [curiosidadeProgress, setCuriosidadeProgress] = useState(0);
  const [selectedUf, setSelectedUf] = useState('SP');

  const estadosRef = useRef<HTMLDivElement>(null);
  const categoriasRef = useRef<HTMLDivElement>(null);
  const diasRef = useRef<HTMLDivElement>(null);
  const brasilRef = useRef<HTMLDivElement>(null);

  const syncLiveBrazil = async (startStr: string, endStr: string) => {
    try {
      const resp = await fetch(
        `/api/impostometro/brasil?dataInicial=${encodeURIComponent(startStr)}&dataFinal=${encodeURIComponent(endStr)}&_t=${Date.now()}`,
        { cache: 'no-store' }
      );
      if (!resp.ok) throw new Error('Erro ao sincronizar Brasil');
      const data = await resp.json();
      if (typeof data.Valor === 'number' && typeof data.Incremento === 'number') {
        const serverNow = new Date(data.Data).getTime();
        const midnight = new Date(data.Midnight).getTime();
        const diffSec = isNaN(serverNow) || isNaN(midnight) ? 0 : Math.max(0, (serverNow - midnight) / 1000);
        const baseAtFetch = data.Valor + data.Incremento * diffSec;
        const nowMs = Date.now();
        setBrasilAnchor({
          baseAtFetch,
          fetchedAtMs: nowMs,
          incrementPerSec: data.Incremento,
        });
        setTotalTaxes(baseAtFetch);
        setIsLiveSource(true);
        setLastSyncedAt(new Date().toLocaleTimeString('pt-BR'));
      }
    } catch {
      // Mantém cálculo proporcional local caso o servidor oficial esteja indisponível
      setIsLiveSource(false);
    }
  };

  const syncLiveEstado = async (uf: string, startStr: string, endStr: string) => {
    try {
      const resp = await fetch(
        `/api/impostometro/estado?estado=${encodeURIComponent(uf)}&dataInicial=${encodeURIComponent(startStr)}&dataFinal=${encodeURIComponent(endStr)}&_t=${Date.now()}`,
        { cache: 'no-store' }
      );
      if (!resp.ok) throw new Error('Erro ao sincronizar Estado');
      const data = await resp.json();
      if (typeof data.Valor === 'number' && typeof data.Incremento === 'number') {
        const serverNow = new Date(data.Data).getTime();
        const midnight = new Date(data.Midnight).getTime();
        const diffSec = isNaN(serverNow) || isNaN(midnight) ? 0 : Math.max(0, (serverNow - midnight) / 1000);
        const baseAtFetch = data.Valor + data.Incremento * diffSec;
        setEstadoAnchor({
          uf,
          baseAtFetch,
          fetchedAtMs: Date.now(),
          incrementPerSec: data.Incremento,
        });
        setEstadoTaxes(baseAtFetch);
      }
    } catch {
      setEstadoAnchor(null);
    }
  };

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    await Promise.all([
      syncLiveBrazil(dataInicial, dataFinal),
      syncLiveEstado(selectedUf, dataInicial, dataFinal),
    ]);
    setIsRefreshing(false);
  };

  // Sincroniza ao abrir a aba sem cache
  useEffect(() => {
    syncLiveBrazil(dataInicial, dataFinal);
    syncLiveEstado(selectedUf, dataInicial, dataFinal);
  }, []);

  // Atualização em tempo real (a cada 250ms, idêntico ao contador-brasil.js oficial)
  useEffect(() => {
    const timer = setInterval(() => {
      const nowMs = Date.now();
      const brElapsed = Math.max(0, (nowMs - brasilAnchor.fetchedAtMs) / 1000);
      const nextBrTotal = brasilAnchor.baseAtFetch + brElapsed * brasilAnchor.incrementPerSec;
      setTotalTaxes(nextBrTotal);

      if (estadoAnchor && estadoAnchor.uf === selectedUf) {
        const ufElapsed = Math.max(0, (nowMs - estadoAnchor.fetchedAtMs) / 1000);
        setEstadoTaxes(estadoAnchor.baseAtFetch + ufElapsed * estadoAnchor.incrementPerSec);
      } else {
        const fallbackEstado = ESTADOS_DATA.find((e) => e.uf === selectedUf) || ESTADOS_DATA[0];
        setEstadoTaxes(nextBrTotal * fallbackEstado.share);
      }
    }, 250);
    return () => clearInterval(timer);
  }, [brasilAnchor, estadoAnchor, selectedUf]);

  // Barra de progresso e troca automática da curiosidade a cada 7 segundos
  useEffect(() => {
    const tick = setInterval(() => {
      setCuriosidadeProgress((prev) => {
        if (prev >= 100) {
          setCuriosidadeIdx((i) => (i + 1) % CURIOSIDADES.length);
          return 0;
        }
        return prev + 2;
      });
    }, 140);
    return () => clearInterval(tick);
  }, []);

  // Recalcula e sincroniza ao alterar "De:" ou "Até:"
  const handleDateChange = (newStart: string, newEnd: string) => {
    setDataInicial(newStart);
    setDataFinal(newEnd);
    const start = parseBrDate(newStart);
    const end = parseBrDate(newEnd);
    if (start && end && end >= start) {
      const fullYearStart = new Date(2026, 0, 1);
      const fullYearEnd = new Date(2026, 11, 17);
      const selectedDays = Math.max(1, (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24) + 1);
      const refDays = (fullYearEnd.getTime() - fullYearStart.getTime()) / (1000 * 60 * 60 * 24) + 1;
      const elapsedSec = Math.max(0, (Date.now() - ANCHOR_MIDNIGHT_MS) / 1000);
      const fallbackTotal = (BASE_VALUE_AT_MIDNIGHT + elapsedSec * INCREMENT_PER_SECOND) * (selectedDays / refDays);
      setBrasilAnchor({
        baseAtFetch: fallbackTotal,
        fetchedAtMs: Date.now(),
        incrementPerSec: INCREMENT_PER_SECOND,
      });
      syncLiveBrazil(newStart, newEnd);
      syncLiveEstado(selectedUf, newStart, newEnd);
    }
  };

  const handleStateChange = (newUf: string) => {
    setSelectedUf(newUf);
    syncLiveEstado(newUf, dataInicial, dataFinal);
  };

  const buildGroups = (value: number) => {
    const safeVal = Math.max(0, value);
    const fixed = safeVal.toFixed(2);
    const [whole, decimal] = fixed.split('.');
    const padded = whole.padStart(15, '0');
    return [
      { label: 'Trilhões', digits: [padded[0], padded[1], padded[2]] },
      { label: 'Bilhões', digits: [padded[3], padded[4], padded[5]] },
      { label: 'Milhões', digits: [padded[6], padded[7], padded[8]] },
      { label: 'Mil', digits: [padded[9], padded[10], padded[11]] },
      { label: 'Reais', digits: [padded[12], padded[13], padded[14]] },
      { label: 'Centavos', digits: [decimal[0], decimal[1]] },
    ];
  };

  const brasilGroups = buildGroups(totalTaxes);
  const currentEstado = ESTADOS_DATA.find((e) => e.uf === selectedUf) || ESTADOS_DATA[0];
  const estadoGroups = buildGroups(estadoTaxes).slice(1); // Estados ficam na casa das centenas de bilhões / bilhões

  const currentCuriosidade = CURIOSIDADES[curiosidadeIdx];
  const curiosityCount = formatInteger(totalTaxes / currentCuriosidade.unitValue);

  const scrollToSection = (ref: React.RefObject<HTMLDivElement | null>) => {
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="rounded-xl overflow-hidden border border-slate-200 bg-[#f4f2f2] shadow-sm">
      {/* CABEÇALHO INSTITUCIONAL DO PORTAL IMPOSTÔMETRO */}
      <header>
        <div className="bg-[#32323c] px-4 md:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {/* Marca tipográfica fiel ao topo do Impostômetro */}
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded bg-[#24817d] flex items-center justify-center border border-white/15 shadow-inner">
                <TrendingUp className="text-[#f3b92f]" size={20} />
              </div>
              <div>
                <span className="font-display font-extrabold text-white text-xl md:text-2xl tracking-tight leading-none block">
                  Impostômetro
                </span>
                <span className="text-[11px] text-slate-300/80 font-medium tracking-wide">
                  Brasil · {isLiveSource && lastSyncedAt ? `Sincronizado às ${lastSyncedAt}` : 'Estimativa estatística (base ACSP/IBPT)'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 text-xs text-slate-300 font-medium mr-1">
              <span>ACSP</span>
              <span aria-hidden="true">·</span>
              <span>IBPT</span>
            </div>
            <button
              type="button"
              onClick={handleManualRefresh}
              disabled={isRefreshing}
              className="px-3.5 py-2 bg-white/10 hover:bg-white/20 disabled:opacity-60 text-white font-semibold text-xs rounded transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw size={13} className={isRefreshing ? 'animate-spin' : ''} />
              <span>Atualizar</span>
            </button>
            <a
              href="https://impostometro.com.br/"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 bg-[#f3b92f] hover:bg-[#e5aa20] text-[#32323c] font-bold text-xs rounded transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <span>Site Oficial</span>
              <ExternalLink size={13} />
            </a>
          </div>
        </div>

        {/* BARRA DE NAVEGAÇÃO #4b4b5a */}
        <nav className="bg-[#4b4b5a] px-4 md:px-8 flex items-center gap-6 overflow-x-auto border-t border-white/5">
          {[
            { label: 'Arrecadação Brasil', action: () => scrollToSection(brasilRef), active: true },
            { label: 'Estados', action: () => scrollToSection(estadosRef), active: false },
            { label: 'Categoria Tributária', action: () => scrollToSection(categoriasRef), active: false },
            { label: 'Dias Trabalhados', action: () => scrollToSection(diasRef), active: false },
          ].map((item, idx) => (
            <button
              key={idx}
              onClick={item.action}
              className={`py-3 text-xs md:text-sm font-semibold whitespace-nowrap shrink-0 border-b-3 transition-colors cursor-pointer ${
                item.active
                  ? 'border-[#f3b92f] text-white'
                  : 'border-transparent text-slate-200 hover:text-white hover:border-[#f3b92f]/60'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </header>

      {/* ÁREA HERO DO CONTADOR (.bg-count) */}
      <section ref={brasilRef} className="relative overflow-hidden py-8 md:py-12 px-3 sm:px-6 md:px-10">
        {/* Foto desfocada de fundo com scrim escuro */}
        <img
          src={SKYLINE_BG}
          alt="Vista urbana desfocada ao entardecer"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover scale-105 blur-[2px]"
        />
        <div className="absolute inset-0 bg-[#1a222b]/65" />

        <div className="relative z-10 max-w-5xl mx-auto">
          {/* Aba superior centralizada "BRASIL" (.counter-options-location) */}
          <div className="flex justify-center">
            <div className="bg-[#24817d] text-white font-bold uppercase text-lg md:text-2xl tracking-wider px-10 py-2.5 rounded-t-[5px] shadow-md">
              Brasil
            </div>
          </div>

          {/* PAINEL PRINCIPAL VERDE-PETRÓLEO (#24817d) */}
          <div className="bg-[#24817d] rounded-[3px] px-3 sm:px-6 md:px-8 pt-5 pb-6 shadow-2xl text-white">
            {/* Linha de seleção de período: De / Até */}
            <div className="flex flex-wrap items-center justify-center gap-4 md:gap-12 mb-5 text-sm md:text-base">
              <label className="flex items-center gap-2 font-semibold text-white/95">
                <span>De:</span>
                <div className="relative flex items-center">
                  <input
                    type="text"
                    value={dataInicial}
                    onChange={(e) => handleDateChange(e.target.value, dataFinal)}
                    aria-label="Data inicial"
                    className="w-28 bg-[#1b6b67] border border-[#136864] text-[#e2e2e2] text-right font-mono text-sm px-2.5 py-1 rounded-[3px] focus:outline-none focus:ring-2 focus:ring-[#56bcb5]"
                  />
                  <Calendar size={13} className="ml-1.5 text-white/60 pointer-events-none" />
                </div>
              </label>

              <label className="flex items-center gap-2 font-semibold text-white/95">
                <span>Até:</span>
                <div className="relative flex items-center">
                  <input
                    type="text"
                    value={dataFinal}
                    onChange={(e) => handleDateChange(dataInicial, e.target.value)}
                    aria-label="Data final"
                    className="w-28 bg-[#1b6b67] border border-[#136864] text-[#e2e2e2] text-right font-mono text-sm px-2.5 py-1 rounded-[3px] focus:outline-none focus:ring-2 focus:ring-[#56bcb5]"
                  />
                  <Calendar size={13} className="ml-1.5 text-white/60 pointer-events-none" />
                </div>
              </label>
            </div>

            {/* CONTADOR HORIZONTAL COM ROLAGEM E LEGENDAS CENTRALIZADAS */}
            <div className="w-full overflow-x-auto pb-2 custom-scrollbar">
              <div className="flex items-start justify-center min-w-max mx-auto px-2 gap-2.5 sm:gap-3.5 md:gap-5">
                {brasilGroups.map((group, gIdx) => (
                  <div key={group.label} className="flex flex-col items-center">
                    <div className="flex items-center gap-[2px] sm:gap-[3px]">
                      {group.digits.map((d, dIdx) => (
                        <FlipDigit key={`${group.label}-${dIdx}`} digit={d} size="lg" />
                      ))}
                    </div>
                    <span className="mt-2 text-[11px] sm:text-xs md:text-sm font-bold text-white/95 tracking-wide text-center">
                      {group.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Texto da data de referência */}
            <p className="text-center text-xs text-white/75 mt-3">
              Dados referentes ao período entre {dataInicial} e {dataFinal}
            </p>
          </div>

          {/* FAIXA DE CURIOSIDADES (#curiosidades-texto) */}
          <div className="bg-[#24817d] rounded-[3px] mt-2.5 overflow-hidden shadow-lg">
            <div className="flex items-center justify-between gap-3 px-3 sm:px-5 py-3.5">
              <button
                onClick={() => {
                  setCuriosidadeIdx((i) => (i - 1 + CURIOSIDADES.length) % CURIOSIDADES.length);
                  setCuriosidadeProgress(0);
                }}
                aria-label="Curiosidade anterior"
                className="w-7 h-7 shrink-0 rounded-[3px] bg-[#56bcb5] hover:bg-[#6bd0c9] text-[#24817d] font-bold flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft size={18} />
              </button>

              <p className="text-center text-white text-xs sm:text-sm md:text-base leading-snug flex-1">
                {currentCuriosidade.prefix}{' '}
                <strong className="font-extrabold text-white tabular-nums">{curiosityCount}</strong>{' '}
                {currentCuriosidade.suffix}
              </p>

              <button
                onClick={() => {
                  setCuriosidadeIdx((i) => (i + 1) % CURIOSIDADES.length);
                  setCuriosidadeProgress(0);
                }}
                aria-label="Próxima curiosidade"
                className="w-7 h-7 shrink-0 rounded-[3px] bg-[#56bcb5] hover:bg-[#6bd0c9] text-[#24817d] font-bold flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight size={18} />
              </button>
            </div>
            {/* Barra de progresso fina #56bcb5 */}
            <div className="h-[3px] w-full bg-[#1b6b67]">
              <div
                className="h-full bg-[#56bcb5] transition-all duration-150"
                style={{ width: `${curiosidadeProgress}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* FAIXA AMARELA SUBNAV (.subnav) */}
      <div className="bg-[#dc9836] relative overflow-hidden">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-stretch sm:items-center justify-between">
          <div className="bg-[#f3b92f] text-[#32323c] font-bold text-sm md:text-base px-6 py-2.5 sm:rounded-r-full shrink-0">
            Veja mais
          </div>
          <div className="flex flex-wrap items-center justify-end gap-4 sm:gap-8 px-4 md:px-6 py-2.5">
            <button
              onClick={() => scrollToSection(estadosRef)}
              className="text-white hover:text-[#32323c] font-semibold text-xs md:text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              Arrecadação nos Estados
            </button>
            <button
              onClick={() => scrollToSection(categoriasRef)}
              className="text-white hover:text-[#32323c] font-semibold text-xs md:text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              Arrecadação por categoria tributária
            </button>
          </div>
        </div>
      </div>

      {/* CONTEÚDO INFERIOR DO PORTAL */}
      <div className="max-w-6xl mx-auto px-4 md:px-8 py-10 space-y-12">
        {/* LINHA 1: DIAS TRABALHADOS + RITMO POR SEGUNDO / NOTÍCIAS */}
        <div ref={diasRef} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 bg-white rounded border border-slate-200 p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
                <h3 className="font-display font-bold text-lg md:text-xl text-[#32323c]">
                  Dias Trabalhados para Pagar Impostos
                </h3>
                <span className="text-xs text-slate-500 font-medium">IBPT · 2010–2024</span>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={DIAS_TRABALHADOS} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                    <defs>
                      <linearGradient id="diasTealFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#24817d" stopOpacity={0.22} />
                        <stop offset="95%" stopColor="#24817d" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="ano" tick={{ fontSize: 11, fill: '#475569' }} />
                    <YAxis domain={[145, 155]} tick={{ fontSize: 11, fill: '#475569' }} />
                    <Tooltip
                      formatter={(v: number) => [`${v} dias`, 'Dias trabalhados']}
                      contentStyle={{
                        borderRadius: '4px',
                        borderColor: '#cbd5e1',
                        fontSize: '12px',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="dias"
                      stroke="#24817d"
                      strokeWidth={2.5}
                      fill="url(#diasTealFill)"
                      dot={{ r: 3.5, fill: '#24817d', strokeWidth: 1.5, stroke: '#fff' }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
            <p className="text-xs text-slate-500 mt-4">
              O brasileiro trabalha em média 149 dias por ano apenas para pagar tributos federais, estaduais e municipais.
            </p>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-6">
            {/* Velocidade de Arrecadação */}
            <div className="bg-white rounded border border-slate-200 p-6">
              <div className="pb-3 mb-4 border-b border-slate-200 space-y-1">
                <h3 className="font-display font-bold text-base text-[#32323c]">
                  Ritmo de Arrecadação em 2026
                </h3>
                <p className="text-[11px] font-semibold text-slate-500">
                  Estimativa estatística (base ACSP/Impostômetro — sem conexão em tempo real)
                </p>
              </div>
              <div className="divide-y divide-slate-100">
                <div className="py-3 flex items-center justify-between gap-2">
                  <span className="text-sm text-slate-600 font-medium">Por Segundo</span>
                  <span className="font-mono font-bold text-[#24817d] text-base tabular-nums">
                    {formatCurrency(brasilAnchor.incrementPerSec)}
                  </span>
                </div>
                <div className="py-3 flex items-center justify-between gap-2">
                  <span className="text-sm text-slate-600 font-medium">Por Minuto</span>
                  <span className="font-mono font-bold text-[#32323c] text-base tabular-nums">
                    {formatCurrency(brasilAnchor.incrementPerSec * 60)}
                  </span>
                </div>
                <div className="py-3 flex items-center justify-between gap-2">
                  <span className="text-sm text-slate-600 font-medium">Por Hora</span>
                  <span className="font-mono font-bold text-[#32323c] text-base tabular-nums">
                    {formatCurrency(brasilAnchor.incrementPerSec * 3600)}
                  </span>
                </div>
              </div>
              <p className="mt-3 pt-3 border-t border-slate-100 text-[11px] text-slate-500 leading-relaxed">
                Os valores por segundo, minuto e hora são médias calculadas estatisticamente a partir da taxa média anual, não representando uma leitura ao vivo via API oficial.
              </p>
              <p className="mt-2 text-[10px] font-semibold text-slate-500 bg-slate-50 border border-slate-100 rounded px-2.5 py-1.5">
                Atualizado em: 18/12/2026 — Dados sujeitos a revisão oficial
              </p>
            </div>

            {/* Destaques / Notícias do Portal */}
            <div className="bg-white rounded border border-slate-200 p-6 flex-1 flex flex-col justify-between">
              <div>
                <div className="pb-3 mb-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display font-bold text-base text-[#32323c]">
                    Destaques ACSP / Impostômetro
                  </h3>
                  <span className="text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded px-2 py-0.5">
                    Resumo informativo de referência (dez/2026)
                  </span>
                </div>
                <ul className="divide-y divide-slate-100 text-sm">
                  <li className="py-2.5 text-slate-700 font-medium">
                    Impostômetro ultrapassa marca de R$ 3,93 trilhões em dezembro de 2026
                  </li>
                  <li className="py-2.5 text-slate-700 font-medium">
                    São Paulo concentra 37,39% de toda a arrecadação tributária nacional
                  </li>
                  <li className="py-2.5 text-slate-700 font-medium">
                    Gasto Brasil supera R$ 5 trilhões em despesas públicas no acumulado do ano
                  </li>
                </ul>
              </div>
              <p className="mt-3 pt-2 border-t border-slate-100 text-[10px] font-semibold text-slate-500 bg-slate-50 border border-slate-100 rounded px-2.5 py-1.5">
                Atualizado em: 18/12/2026 — Dados sujeitos a revisão oficial
              </p>
            </div>
          </div>
        </div>

        {/* SEÇÃO ARRECADAÇÃO NOS ESTADOS (.counter-uf) */}
        <section ref={estadosRef} className="bg-white rounded border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 bg-[#e6e6e6] border-b border-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <MapPin size={18} className="text-[#24817d]" />
              <h3 className="font-display font-bold text-lg text-[#32323c]">
                Arrecadação nos Estados
              </h3>
            </div>

            <div className="relative">
              <select
                value={selectedUf}
                onChange={(e) => handleStateChange(e.target.value)}
                aria-label="Selecionar estado"
                className="appearance-none bg-white border border-slate-300 rounded px-4 py-2 pr-9 text-sm font-semibold text-[#32323c] focus:outline-none focus:ring-2 focus:ring-[#24817d] cursor-pointer"
              >
                {ESTADOS_DATA.map((uf) => (
                  <option key={uf.uf} value={uf.uf}>
                    {uf.nome} ({uf.uf}) — {(uf.share * 100).toFixed(2)}%
                  </option>
                ))}
              </select>
              <ChevronDown
                size={16}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none"
              />
            </div>
          </div>

          {/* Painel cinza-ardósia característico da seção UF (#60606a) */}
          <div className="bg-[#60606a] px-4 md:px-8 py-6 text-white">
            <div className="text-center mb-4">
              <span className="text-xs uppercase tracking-widest text-white/75 font-semibold">
                {currentEstado.nome} · Participação Nacional: {(currentEstado.share * 100).toFixed(2)}%
              </span>
            </div>

            <div className="w-full overflow-x-auto pb-2 custom-scrollbar">
              <div className="flex items-start justify-center min-w-max mx-auto gap-2 sm:gap-3.5">
                {estadoGroups.map((group) => (
                  <div key={group.label} className="flex flex-col items-center">
                    <div className="flex items-center gap-[2px]">
                      {group.digits.map((d, dIdx) => (
                        <FlipDigit key={`${group.label}-${dIdx}`} digit={d} size="md" />
                      ))}
                    </div>
                    <span className="mt-2 text-[11px] font-bold text-white/90">{group.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Barra de Esferas Tributárias (#4bb3ff Federal, #188bde Estadual, #2b649c Municipal) */}
            <div className="mt-6 max-w-3xl mx-auto">
              <div className="flex h-8 rounded-[3px] overflow-hidden text-xs font-bold shadow-inner">
                <div
                  style={{ width: `${currentEstado.federal}%` }}
                  className="bg-[#4bb3ff] flex items-center justify-center text-white px-2 truncate"
                >
                  Federal {currentEstado.federal}%
                </div>
                <div
                  style={{ width: `${currentEstado.estadual}%` }}
                  className="bg-[#188bde] flex items-center justify-center text-white px-2 truncate"
                >
                  Estadual {currentEstado.estadual}%
                </div>
                {currentEstado.municipal > 0 && (
                  <div
                    style={{ width: `${currentEstado.municipal}%` }}
                    className="bg-[#2b649c] flex items-center justify-center text-white px-1 truncate"
                  >
                    {currentEstado.municipal}%
                  </div>
                )}
              </div>
              <div className="flex items-center justify-center gap-6 mt-2.5 text-xs text-white/80">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#4bb3ff] inline-block" /> Federal
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#188bde] inline-block" /> Estadual
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#2b649c] inline-block" /> Municipal
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* SEÇÃO ARRECADAÇÃO POR CATEGORIA TRIBUTÁRIA */}
        <section ref={categoriasRef} className="bg-white rounded border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 bg-[#e6e6e6] border-b border-slate-300 flex items-center justify-between">
            <h3 className="font-display font-bold text-lg text-[#32323c]">
              Arrecadação por Categoria Tributária
            </h3>
            <span className="text-xs font-medium text-slate-600">Estimativa acumulada 2026</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                  <th className="py-3 px-6 font-bold">Tributo</th>
                  <th className="py-3 px-4 font-bold">Esfera</th>
                  <th className="py-3 px-4 font-bold text-right">Participação</th>
                  <th className="py-3 px-6 font-bold text-right">Valor Estimado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {CATEGORIAS_TRIBUTOS.map((trib) => (
                  <tr key={trib.nome} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-6 font-semibold text-[#32323c]">
                      <div className="flex items-center gap-2.5">
                        <span className={`w-2.5 h-2.5 rounded-xs shrink-0 ${trib.cor}`} />
                        <span>{trib.nome}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{trib.esfera}</td>
                    <td className="py-3 px-4 text-right font-mono text-slate-700 tabular-nums">
                      {(trib.share * 100).toFixed(1)}%
                    </td>
                    <td className="py-3 px-6 text-right font-mono font-bold text-[#24817d] tabular-nums">
                      {formatCurrency(totalTaxes * trib.share)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* RODAPÉ INSTITUCIONAL */}
      <footer className="bg-[#32323c] text-slate-300 text-xs px-6 py-4 text-center space-y-1">
        <p>Referência visual e metodológica: Impostômetro ACSP / IBPT · Dados calibrados para 2026</p>
        <p className="text-[11px] text-slate-400">Atualizado em: 18/12/2026 — Dados sujeitos a revisão oficial</p>
      </footer>
    </div>
  );
};
