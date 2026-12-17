import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const DATE_REGEX = /^\d{2}\/\d{2}\/\d{4}$/;
const UF_SET = new Set([
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO',
  'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI',
  'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO',
]);

function setNoCacheHeaders(res: express.Response) {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  res.setHeader('Surrogate-Control', 'no-store');
}

function getTodayBr(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

async function fetchWithTimeout(url: string, headers: Record<string, string> = {}, timeoutMs = 6500) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      headers: {
        'User-Agent': 'MonitorTransparencia/1.0',
        ...headers,
      },
      signal: controller.signal,
    });
  } finally {
    clearTimeout(id);
  }
}

async function startServer() {
  const app = express();

  // Desativa ETag para evitar respostas 304 em cache no celular
  app.set('etag', false);

  // Rota ao vivo do Impostômetro Brasil
  app.get('/api/impostometro/brasil', async (req, res) => {
    setNoCacheHeaders(res);

    const rawInit = typeof req.query.dataInicial === 'string' ? req.query.dataInicial.trim() : '01/01/2026';
    const rawEnd = typeof req.query.dataFinal === 'string' ? req.query.dataFinal.trim() : getTodayBr();

    const dataInicial = DATE_REGEX.test(rawInit) ? rawInit : '01/01/2026';
    const dataFinal = DATE_REGEX.test(rawEnd) ? rawEnd : getTodayBr();

    try {
      const target = `https://impostometro.com.br/Contador/Brasil?dataInicial=${encodeURIComponent(dataInicial)}&dataFinal=${encodeURIComponent(dataFinal)}`;
      const upstream = await fetchWithTimeout(target, {
        'X-Requested-With': 'XMLHttpRequest',
        Accept: 'application/json',
      });

      if (!upstream.ok) {
        throw new Error(`HTTP ${upstream.status}`);
      }

      const data = (await upstream.json()) as {
        Valor?: number;
        Incremento?: number;
        Data?: string;
        Midnight?: string;
      };

      if (typeof data.Valor !== 'number' || typeof data.Incremento !== 'number') {
        throw new Error('Formato inesperado do Impostometro');
      }

      res.json({
        Valor: data.Valor,
        Incremento: data.Incremento,
        Data: data.Data || new Date().toISOString(),
        Midnight: data.Midnight || new Date().toISOString(),
        source: 'live',
        fetchedAt: new Date().toISOString(),
      });
    } catch {
      res.status(502).json({
        error: 'Não foi possível consultar o servidor oficial do Impostômetro neste momento.',
        source: 'unavailable',
        fetchedAt: new Date().toISOString(),
      });
    }
  });

  // Rota ao vivo do Impostômetro por Estado
  app.get('/api/impostometro/estado', async (req, res) => {
    setNoCacheHeaders(res);

    const rawUf = typeof req.query.estado === 'string' ? req.query.estado.trim().toUpperCase() : 'SP';
    const estado = UF_SET.has(rawUf) ? rawUf : 'SP';

    const rawInit = typeof req.query.dataInicial === 'string' ? req.query.dataInicial.trim() : '01/01/2026';
    const rawEnd = typeof req.query.dataFinal === 'string' ? req.query.dataFinal.trim() : getTodayBr();

    const dataInicial = DATE_REGEX.test(rawInit) ? rawInit : '01/01/2026';
    const dataFinal = DATE_REGEX.test(rawEnd) ? rawEnd : getTodayBr();

    try {
      const target = `https://impostometro.com.br/Contador/Estado?estado=${encodeURIComponent(estado)}&dataInicial=${encodeURIComponent(dataInicial)}&dataFinal=${encodeURIComponent(dataFinal)}`;
      const upstream = await fetchWithTimeout(target, {
        'X-Requested-With': 'XMLHttpRequest',
        Accept: 'application/json',
      });

      if (!upstream.ok) {
        throw new Error(`HTTP ${upstream.status}`);
      }

      const data = (await upstream.json()) as {
        Valor?: number;
        Incremento?: number;
        Data?: string;
        Midnight?: string;
      };

      if (typeof data.Valor !== 'number' || typeof data.Incremento !== 'number') {
        throw new Error('Formato inesperado do Impostometro Estado');
      }

      res.json({
        Valor: data.Valor,
        Incremento: data.Incremento,
        Data: data.Data || new Date().toISOString(),
        Midnight: data.Midnight || new Date().toISOString(),
        estado,
        source: 'live',
        fetchedAt: new Date().toISOString(),
      });
    } catch {
      res.status(502).json({
        error: 'Não foi possível consultar os dados estaduais do Impostômetro.',
        estado,
        source: 'unavailable',
        fetchedAt: new Date().toISOString(),
      });
    }
  });

  // Rota ao vivo de notícias oficiais da Previdência Social / INSS
  app.get('/api/inss/noticias', async (_req, res) => {
    setNoCacheHeaders(res);

    try {
      const upstream = await fetchWithTimeout('https://www.gov.br/previdencia/pt-br/noticias', {
        Accept: 'text/html',
      });

      if (!upstream.ok) {
        throw new Error(`HTTP ${upstream.status}`);
      }

      const html = await upstream.text();
      const linkRegex = /<a[^>]+href="(https:\/\/www\.gov\.br\/previdencia\/pt-br\/noticias\/\d{4}\/[^"]+)"[^>]*>([^<]+)<\/a>/gi;
      const seen = new Set<string>();
      const items: { title: string; url: string }[] = [];

      let match: RegExpExecArray | null;
      while ((match = linkRegex.exec(html)) !== null && items.length < 6) {
        const url = match[1].trim();
        const title = match[2].replace(/\s+/g, ' ').trim();
        if (title.length > 18 && !seen.has(url)) {
          seen.add(url);
          items.push({ title, url });
        }
      }

      res.json({
        items,
        source: 'gov.br/previdencia',
        fetchedAt: new Date().toISOString(),
      });
    } catch {
      res.status(502).json({
        items: [],
        error: 'Não foi possível carregar as notícias oficiais no momento.',
        fetchedAt: new Date().toISOString(),
      });
    }
  });

  // Rota ao vivo de matérias recentes da imprensa (Poder360 INSS + Google Notícias últimos 30 dias)
  app.get('/api/inss/materias', async (_req, res) => {
    setNoCacheHeaders(res);

    const decodeEntities = (str: string) =>
      str
        .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/&nbsp;/g, ' ')
        .trim();

    const extractTag = (block: string, tag: string) => {
      const m = block.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i'));
      return m ? decodeEntities(m[1]) : '';
    };

    const parseRssItems = (xml: string, defaultSource: string, maxItems: number) => {
      const items: { title: string; url: string; source: string; pubDate: string; timestamp: number }[] = [];
      const itemRegex = /<item>([\s\S]*?)<\/item>/gi;
      let m: RegExpExecArray | null;
      while ((m = itemRegex.exec(xml)) !== null && items.length < maxItems) {
        const block = m[1];
        let title = extractTag(block, 'title');
        const url = extractTag(block, 'link');
        const pubDate = extractTag(block, 'pubDate');
        const sourceTag = extractTag(block, 'source');
        let source = sourceTag || defaultSource;

        if (source && title.endsWith(` - ${source}`)) {
          title = title.slice(0, -(` - ${source}`.length)).trim();
        } else if (!sourceTag && title.includes(' - ')) {
          const parts = title.split(' - ');
          const possibleSource = parts[parts.length - 1].trim();
          if (possibleSource.length > 2 && possibleSource.length < 40) {
            source = possibleSource;
            title = parts.slice(0, -1).join(' - ').trim();
          }
        }

        const ts = pubDate ? new Date(pubDate).getTime() : 0;
        if (title && url) {
          items.push({
            title,
            url,
            source,
            pubDate,
            timestamp: isNaN(ts) ? 0 : ts,
          });
        }
      }
      return items;
    };

    try {
      const [gnewsRes, poderRes] = await Promise.allSettled([
        fetchWithTimeout(
          'https://news.google.com/rss/search?q=%22fila+do+INSS%22+OR+%22tempo+de+espera+do+INSS%22+when:30d&hl=pt-BR&gl=BR&ceid=BR:pt-419',
          { Accept: 'application/rss+xml, application/xml, text/xml' }
        ),
        fetchWithTimeout('https://www.poder360.com.br/tag/inss/feed/', {
          Accept: 'application/rss+xml, application/xml, text/xml',
        }),
      ]);

      const collected: { title: string; url: string; source: string; pubDate: string; timestamp: number }[] = [];

      if (gnewsRes.status === 'fulfilled' && gnewsRes.value.ok) {
        const xml = await gnewsRes.value.text();
        collected.push(...parseRssItems(xml, 'Imprensa Nacional', 8));
      }

      if (poderRes.status === 'fulfilled' && poderRes.value.ok) {
        const xml = await poderRes.value.text();
        const p360Items = parseRssItems(xml, 'Poder360', 8).filter((it) =>
          /inss|previd[êe]ncia|aposentad|benef[íi]cio|per[íi]cia|bpc/i.test(it.title)
        );
        collected.push(...p360Items);
      }

      // Ordena da mais recente para a mais antiga e remove títulos duplicados
      collected.sort((a, b) => b.timestamp - a.timestamp);
      const seenTitles = new Set<string>();
      const uniqueItems = collected.filter((it) => {
        const key = it.title.toLowerCase().slice(0, 45);
        if (seenTitles.has(key)) return false;
        seenTitles.add(key);
        return true;
      });

      res.json({
        items: uniqueItems.slice(0, 6),
        fetchedAt: new Date().toISOString(),
      });
    } catch {
      res.status(502).json({
        items: [],
        error: 'Não foi possível carregar as matérias recentes no momento.',
        fetchedAt: new Date().toISOString(),
      });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(
      express.static(distDir, {
        setHeaders(res, filePath) {
          if (filePath.endsWith('.html')) {
            setNoCacheHeaders(res);
          }
        },
      })
    );

    app.get('*', (_req, res) => {
      setNoCacheHeaders(res);
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
