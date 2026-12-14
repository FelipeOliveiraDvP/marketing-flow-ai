export type ReportPeriod = '7' | '30' | '90';

const channels = ['WhatsApp Business', 'Webchat (Site)', 'Instagram Direct', 'E-mail de suporte'];

interface PeriodSnapshot {
  grouping: string;
  volume: [interval: string, resolved: number, escalated: number][];
  channelCounts: [number, number, number, number];
  previousTotal: number;
  previousResolutionRate: number;
  responseTime: number;
  previousResponseTime: number;
  satisfaction: number;
  previousSatisfaction: number;
  reviews: number;
}

const snapshots: Record<ReportPeriod, PeriodSnapshot> = {
  '7': {
    grouping: 'por dia',
    volume: [
      ['Seg', 380, 95],
      ['Ter', 440, 110],
      ['Qua', 415, 102],
      ['Qui', 510, 125],
      ['Sex', 465, 118],
      ['Sáb', 470, 150],
      ['Dom', 332, 130],
    ],
    channelCounts: [2113, 960, 499, 270],
    previousTotal: 3364,
    previousResolutionRate: 73.8,
    responseTime: 1.8,
    previousResponseTime: 2.2,
    satisfaction: 94.6,
    previousSatisfaction: 93.4,
    reviews: 1190,
  },
  '30': {
    grouping: 'por semana',
    volume: [
      ['Dias 1–7', 2800, 840],
      ['Dias 8–14', 3000, 900],
      ['Dias 15–21', 3100, 930],
      ['Dias 22–28', 2900, 874],
      ['Dias 29–30', 880, 266],
    ],
    channelCounts: [8905, 4122, 2309, 1154],
    previousTotal: 14820,
    previousResolutionRate: 73.1,
    responseTime: 2.1,
    previousResponseTime: 2.4,
    satisfaction: 93.8,
    previousSatisfaction: 92.4,
    reviews: 4868,
  },
  '90': {
    grouping: 'a cada 15 dias',
    volume: [
      ['Dias 1–15', 5500, 1950],
      ['Dias 16–30', 5650, 2040],
      ['Dias 31–45', 6200, 2100],
      ['Dias 46–60', 5819, 2371],
      ['Dias 61–75', 6380, 1949],
      ['Dias 76–90', 6300, 1861],
    ],
    channelCounts: [25022, 12992, 6737, 3369],
    previousTotal: 43800,
    previousResolutionRate: 71.2,
    responseTime: 2.3,
    previousResponseTime: 2.6,
    satisfaction: 92.9,
    previousSatisfaction: 91.3,
    reviews: 14200,
  },
};

const conversationStatuses = {
  resolved: { label: 'Resolvida pela IA', color: 'green' },
  open: { label: 'Em atendimento', color: 'blue' },
  escalated: { label: 'Transferida', color: 'yellow' },
} as const;

const conversations = [
  {
    client: 'Lucas Mendes',
    subject: 'Rastreio do pedido #BR-84920',
    agent: 'Sofia (IA)',
    channel: 'WhatsApp',
    status: 'resolved',
    updated: 'há 3 min',
  },
  {
    client: 'Mariana Costa',
    subject: 'Solicitação de 2ª via de nota fiscal',
    agent: 'Clara (IA)',
    channel: 'Webchat',
    status: 'open',
    updated: 'há 8 min',
  },
  {
    client: 'Rafael Oliveira',
    subject: 'Troca por defeito na embalagem',
    agent: 'Camila (humano)',
    channel: 'Instagram',
    status: 'escalated',
    updated: 'há 14 min',
  },
] as const;

const countFormatter = new Intl.NumberFormat('pt-BR');
const decimalFormatter = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});
const changeFormatter = new Intl.NumberFormat('pt-BR', {
  signDisplay: 'exceptZero',
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

export const formatCount = (value: number) => countFormatter.format(value);
const formatDecimal = (value: number) => decimalFormatter.format(value);
const formatChange = (value: number) => changeFormatter.format(value);

export function getDashboardReport(period: ReportPeriod) {
  const snapshot = snapshots[period];
  const volume = snapshot.volume.map(([interval, resolved, escalated]) => ({
    interval,
    resolved,
    escalated,
  }));
  const resolved = volume.reduce((sum, point) => sum + point.resolved, 0);
  const escalated = volume.reduce((sum, point) => sum + point.escalated, 0);
  const total = resolved + escalated;
  const resolutionRate = (resolved / total) * 100;

  return {
    period,
    grouping: snapshot.grouping,
    volume,
    total,
    resolved,
    escalated,
    metrics: [
      {
        key: 'total',
        label: 'Total de conversas',
        value: formatCount(total),
        change: `${formatChange((total / snapshot.previousTotal - 1) * 100)}%`,
        detail: `vs. ${formatCount(snapshot.previousTotal)} no período anterior`,
      },
      {
        key: 'resolution',
        label: 'Resolução autônoma da IA',
        value: `${formatDecimal(resolutionRate)}%`,
        change: `${formatChange(resolutionRate - snapshot.previousResolutionRate)} p.p.`,
        detail: `${formatCount(resolved)} atendimentos resolvidos pela IA`,
      },
      {
        key: 'response',
        label: 'Tempo médio da 1ª resposta',
        value: `${formatDecimal(snapshot.responseTime)} s`,
        change: `${formatChange(snapshot.responseTime - snapshot.previousResponseTime)} s`,
        detail: 'Menos que no período anterior',
      },
      {
        key: 'satisfaction',
        label: 'CSAT (satisfação)',
        value: `${formatDecimal(snapshot.satisfaction)}%`,
        change: `${formatChange(snapshot.satisfaction - snapshot.previousSatisfaction)} p.p.`,
        detail: `Com base em ${formatCount(snapshot.reviews)} avaliações`,
      },
    ] as const,
    channels: channels.map((name, index) => {
      const count = snapshot.channelCounts[index];
      return { name, count, share: Math.round((count / total) * 100) };
    }),
    conversations: conversations.map(({ status, ...conversation }) => ({
      ...conversation,
      status: conversationStatuses[status],
    })),
  };
}

export function getReportDownload(report: ReturnType<typeof getDashboardReport>) {
  const rows = [
    ['Seção', 'Item', 'Valor', 'Complemento', 'Agente', 'Canal', 'Status', 'Atualizado'],
    ['Período', 'Dias', report.period],
    ...report.metrics.map(({ label, value, change, detail }) => [
      'Indicadores',
      label,
      value,
      `${detail} · Variação: ${change}`,
    ]),
    ...report.volume.flatMap(({ interval, resolved, escalated }) => [
      ['Volume', interval, resolved, 'Resolvidas pela IA'],
      ['Volume', interval, escalated, 'Transferidas para humanos'],
    ]),
    ...report.channels.map(({ name, count, share }) => ['Canais', name, count, `${share}%`]),
    ...report.conversations.map(({ client, subject, agent, channel, status, updated }) => [
      'Conversas recentes',
      client,
      '',
      subject,
      agent,
      channel,
      status.label,
      updated,
    ]),
  ];
  const csv = rows
    .map((row) => {
      const columns = Array.from({ length: rows[0].length }, (_, index) => row[index] ?? '');
      return columns.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(';');
    })
    .join('\r\n');

  return `data:text/csv;charset=utf-8,${encodeURIComponent(`\uFEFF${csv}`)}`;
}
