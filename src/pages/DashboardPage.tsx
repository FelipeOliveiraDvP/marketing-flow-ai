import '@mantine/charts/styles.css';

import { useState } from 'react';
import {
  IconBolt,
  IconDownload,
  IconMessageCircle,
  IconSparkles,
  IconThumbUp,
} from '@tabler/icons-react';
import { BarChart } from '@mantine/charts';
import {
  Badge,
  Box,
  Button,
  Grid,
  Group,
  Paper,
  Progress,
  SegmentedControl,
  SimpleGrid,
  Stack,
  Table,
  Text,
  Title,
  VisuallyHidden,
} from '@mantine/core';
import {
  formatCount,
  getDashboardReport,
  getReportDownload,
  type ReportPeriod,
} from '../features/dashboard/report';
import classes from './DashboardPage.module.css';

const periodOptions = [
  { value: '7', label: '7 dias' },
  { value: '30', label: '30 dias' },
  { value: '90', label: '90 dias' },
] as const;

const metricIcons = {
  total: IconMessageCircle,
  resolution: IconSparkles,
  response: IconBolt,
  satisfaction: IconThumbUp,
};

const volumeSeries = [
  { name: 'resolved', label: 'Resolvidas pela IA', color: 'var(--mantine-primary-color-filled)' },
  { name: 'escalated', label: 'Transferidas para humanos', color: 'gray.5' },
];

const badgeText = 'light-dark(var(--mantine-color-dark-8), var(--mantine-color-gray-2))';

export function DashboardPage() {
  const [period, setPeriod] = useState<ReportPeriod>('7');
  const report = getDashboardReport(period);

  return (
    <Stack gap="xl" className={classes.dashboard}>
      <Group justify="space-between" align="center" gap="md">
        <Stack gap="xs">
          <Title order={1} size="h2">
            Dashboard Analítico
          </Title>
          <Text c="var(--dashboard-muted)" size="sm">
            Desempenho dos agentes de IA, volume por canal e satisfação dos clientes.
          </Text>
          <Text c="var(--dashboard-muted)" size="xs">
            Dados demonstrativos
          </Text>
        </Stack>
        <Group gap="xs">
          <SegmentedControl<ReportPeriod>
            aria-label="Período do relatório"
            data={[...periodOptions]}
            value={period}
            onChange={setPeriod}
            color="var(--mantine-primary-color-filled)"
            size="sm"
            withItemsBorders={false}
            transitionDuration={0}
            className={classes.periodControl}
            classNames={{ label: classes.periodLabel }}
          />
          <Button
            component="a"
            href={getReportDownload(report)}
            download={`dashboard-analitico-${period}-dias.csv`}
            variant="default"
            size="sm"
            leftSection={<IconDownload size={17} aria-hidden="true" />}
          >
            Exportar relatório
          </Button>
        </Group>
      </Group>

      <VisuallyHidden role="status">
        Período de {period} dias: {formatCount(report.total)} conversas.
      </VisuallyHidden>

      <SimpleGrid
        component="section"
        aria-label="Indicadores principais"
        cols={{ base: 1, xs: 2, xl: 4 }}
        spacing="md"
      >
        {report.metrics.map(({ key, label, value, change, detail }) => {
          const Icon = metricIcons[key];
          return (
            <Paper key={key} component="article" withBorder p={{ base: 'md', lg: 'lg' }}>
              <Stack gap="xs" h="100%" justify="space-between">
                <Group justify="space-between" wrap="nowrap" gap="xs">
                  <Title order={2} size="sm" fw={600} c="var(--dashboard-muted)">
                    {label}
                  </Title>
                  <Box c="var(--mantine-primary-color-filled)" className={classes.metricIcon}>
                    <Icon size={18} aria-hidden="true" />
                  </Box>
                </Group>
                <Group
                  justify="space-between"
                  gap="xs"
                  align="baseline"
                  className={classes.numbers}
                >
                  <Text size="xl" fw={700}>
                    {value}
                  </Text>
                  <Badge
                    color="green"
                    c={badgeText}
                    variant="light"
                    radius="sm"
                    className={classes.change}
                  >
                    {change}
                  </Badge>
                </Group>
                <Text size="xs" c="var(--dashboard-muted)">
                  {detail}
                </Text>
              </Stack>
            </Paper>
          );
        })}
      </SimpleGrid>

      <Grid gap="md">
        <Grid.Col span={{ base: 12, xl: 8 }}>
          <Paper
            component="section"
            aria-labelledby="volume-title"
            withBorder
            h="100%"
            p={{ base: 'md', lg: 'lg' }}
          >
            <Stack gap="md">
              <Group justify="space-between" align="flex-start" gap="xs">
                <Stack gap="xs">
                  <Title id="volume-title" order={2} size="h5">
                    Volume de conversas {report.grouping}
                  </Title>
                  <Text size="xs" c="var(--dashboard-muted)">
                    Atendimentos resolvidos pela IA e transferidos para humanos
                  </Text>
                </Stack>
                <Group component="ul" gap="md" className={classes.legend}>
                  {volumeSeries.map(({ name, label, color }) => (
                    <Group component="li" key={name} gap="xs" wrap="nowrap">
                      <Box className={classes.legendSwatch} bg={color} aria-hidden="true" />
                      <Text size="xs" c="var(--dashboard-muted)">
                        {label}
                      </Text>
                    </Group>
                  ))}
                </Group>
              </Group>
              <VisuallyHidden id="volume-summary">
                {formatCount(report.resolved)} conversas resolvidas pela IA e{' '}
                {formatCount(report.escalated)} transferidas para humanos em {period} dias.
              </VisuallyHidden>
              <BarChart
                h={248}
                data={report.volume}
                dataKey="interval"
                series={volumeSeries}
                textColor="var(--dashboard-muted)"
                valueFormatter={formatCount}
                gridAxis="x"
                tickLine="none"
                maxBarWidth={28}
                barProps={{ radius: [3, 3, 0, 0], isAnimationActive: false }}
                xAxisProps={{ tickMargin: 8, minTickGap: 12 }}
                yAxisProps={{ width: 43 }}
                role="group"
                aria-labelledby="volume-title"
                aria-describedby="volume-summary"
              />
            </Stack>
          </Paper>
        </Grid.Col>

        <Grid.Col span={{ base: 12, xl: 4 }}>
          <Paper
            component="section"
            aria-labelledby="channels-title"
            withBorder
            h="100%"
            p={{ base: 'md', lg: 'lg' }}
          >
            <Stack gap="lg">
              <Stack gap="xs">
                <Title id="channels-title" order={2} size="h5">
                  Distribuição por canal
                </Title>
                <Text size="xs" c="var(--dashboard-muted)">
                  Participação no volume total ({formatCount(report.total)})
                </Text>
              </Stack>
              {report.channels.map(({ name, count, share }) => (
                <Stack key={name} gap="xs">
                  <Group justify="space-between" gap="xs" className={classes.numbers}>
                    <Text size="sm" fw={500}>
                      {name}
                    </Text>
                    <Text size="sm">
                      {formatCount(count)} ({share}%)
                    </Text>
                  </Group>
                  <Progress value={share} size="sm" radius="xl" aria-hidden="true" />
                </Stack>
              ))}
            </Stack>
          </Paper>
        </Grid.Col>
      </Grid>

      <Stack component="section" aria-labelledby="conversations-title" gap="sm">
        <Title id="conversations-title" order={2} size="h5">
          Conversas recentes
        </Title>
        <Paper withBorder className={classes.tablePanel}>
          <Table.ScrollContainer
            minWidth={720}
            type="native"
            tabIndex={0}
            role="region"
            aria-labelledby="conversations-title"
          >
            <Table
              aria-labelledby="conversations-title"
              highlightOnHover
              horizontalSpacing="md"
              verticalSpacing="sm"
              tabularNums
            >
              <Table.Thead className={classes.tableHead}>
                <Table.Tr>
                  <Table.Th scope="col">Cliente</Table.Th>
                  <Table.Th scope="col">Assunto</Table.Th>
                  <Table.Th scope="col">Agente</Table.Th>
                  <Table.Th scope="col">Canal</Table.Th>
                  <Table.Th scope="col">Status</Table.Th>
                  <Table.Th scope="col" ta="right">
                    Atualizado
                  </Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {report.conversations.map(
                  ({ client, subject, agent, channel, status, updated }) => (
                    <Table.Tr key={client}>
                      <Table.Th scope="row" fw={600}>
                        {client}
                      </Table.Th>
                      <Table.Td c="var(--dashboard-muted)">{subject}</Table.Td>
                      <Table.Td>{agent}</Table.Td>
                      <Table.Td c="var(--dashboard-muted)">{channel}</Table.Td>
                      <Table.Td>
                        <Badge
                          color={status.color}
                          c={badgeText}
                          variant="light"
                          className={classes.change}
                        >
                          {status.label}
                        </Badge>
                      </Table.Td>
                      <Table.Td c="var(--dashboard-muted)" ta="right" className={classes.updated}>
                        {updated}
                      </Table.Td>
                    </Table.Tr>
                  )
                )}
              </Table.Tbody>
            </Table>
          </Table.ScrollContainer>
        </Paper>
      </Stack>
    </Stack>
  );
}
