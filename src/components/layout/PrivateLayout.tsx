import { type ReactNode, useEffect, useRef } from 'react';
import {
  IconChartBar,
  IconChevronRight,
  IconLayoutGrid,
  IconLogout,
  IconUsers,
} from '@tabler/icons-react';
import {
  AppShell,
  Avatar,
  Box,
  Breadcrumbs,
  Burger,
  Button,
  Container,
  Drawer,
  Group,
  NavLink,
  Stack,
  Text,
  ThemeIcon,
  useMantineTheme,
} from '@mantine/core';
import { useDisclosure, useMediaQuery } from '@mantine/hooks';
import classes from './PrivateLayout.module.css';

const navigationItems = [
  { page: 'dashboard', label: 'Painel', title: 'Dashboard Analítico', Icon: IconChartBar },
  { page: 'users', label: 'Usuários', title: 'Usuários', Icon: IconUsers },
] as const;

type PrivatePage = (typeof navigationItems)[number]['page'];

interface PrivateLayoutProps {
  children: ReactNode;
  activePage: PrivatePage;
  userName: string;
  onNavigate: (page: PrivatePage) => void;
  onLogout: () => void;
}

export function PrivateLayout({
  children,
  activePage,
  userName,
  onNavigate,
  onLogout,
}: PrivateLayoutProps) {
  const [opened, { toggle, close }] = useDisclosure();
  const main = useRef<HTMLElement>(null);
  const { breakpoints, primaryColor } = useMantineTheme();
  const desktop = useMediaQuery(`(min-width: ${breakpoints.lg})`);
  const pageTitle = navigationItems.find(({ page }) => page === activePage)?.title;

  useEffect(() => {
    if (desktop) {
      close();
    }
  }, [desktop, close]);

  const navigation = (
    <Stack component="nav" aria-label="Navegação principal" gap={4} p="sm">
      <Text size="xs" fw={600} c="var(--private-muted)" px="xs" mb={4}>
        Operação
      </Text>
      {navigationItems.map(({ page, label, Icon }) => (
        <NavLink
          key={page}
          component="button"
          type="button"
          className={classes.navLink}
          active={activePage === page}
          aria-current={activePage === page ? 'page' : undefined}
          label={label}
          leftSection={<Icon size={18} aria-hidden="true" />}
          onClick={() => {
            close();
            if (activePage !== page) {
              onNavigate(page);
            }
            if (desktop) {
              main.current?.focus();
            }
          }}
        />
      ))}
    </Stack>
  );

  return (
    <AppShell
      className={classes.shell}
      layout="alt"
      header={{ height: 56 }}
      navbar={{ width: 240, breakpoint: 'lg', collapsed: { mobile: true } }}
      padding={{ base: 'md', md: 'lg', lg: 'xl' }}
    >
      <AppShell.Header>
        <Group h="100%" px={{ base: 'md', lg: 'xl' }} justify="space-between" wrap="nowrap">
          <Group gap="xs" wrap="nowrap" className={classes.headerContext}>
            <Burger
              opened={opened}
              onClick={toggle}
              hiddenFrom="lg"
              size="md"
              aria-label={opened ? 'Fechar menu' : 'Abrir menu'}
              aria-expanded={opened}
              aria-haspopup="dialog"
              aria-controls={opened ? 'private-navigation' : undefined}
            />
            <Box component="nav" aria-label="Localização" visibleFrom="sm">
              <Breadcrumbs separator={<IconChevronRight size={14} aria-hidden="true" />}>
                <Text size="sm" c="var(--private-muted)">
                  Operação
                </Text>
                <Text size="sm" fw={600} aria-current="page">
                  {pageTitle}
                </Text>
              </Breadcrumbs>
            </Box>
            <Text size="sm" fw={600} truncate hiddenFrom="sm">
              {pageTitle}
            </Text>
          </Group>
          <Button
            variant="default"
            size="sm"
            leftSection={<IconLogout size={16} aria-hidden="true" />}
            onClick={onLogout}
          >
            Sair
          </Button>
        </Group>
      </AppShell.Header>
      <AppShell.Navbar component="aside" visibleFrom="lg">
        <Group h={56} px="md" gap="sm" className={classes.sidebarHeading}>
          <ThemeIcon size="md" aria-hidden="true">
            <IconLayoutGrid size={17} />
          </ThemeIcon>
          <Text fw={700} size="sm">
            Área privada
          </Text>
        </Group>
        {navigation}
        <Group mt="auto" p="md" gap="sm" wrap="nowrap" className={classes.sidebarFooter}>
          <Avatar name={userName} color={primaryColor} size="sm" radius="xl" aria-hidden="true" />
          <Stack gap={0} className={classes.headerContext}>
            <Text size="sm" fw={600} truncate>
              {userName}
            </Text>
            <Text size="xs" c="var(--private-muted)">
              Sessão de demonstração
            </Text>
          </Stack>
        </Group>
      </AppShell.Navbar>
      <Drawer
        classNames={{ content: classes.shell }}
        id="private-navigation"
        opened={opened && !desktop}
        onClose={close}
        title="Área privada"
        size="min(17rem, 85vw)"
        padding="xs"
        closeButtonProps={{ 'aria-label': 'Fechar menu' }}
      >
        {navigation}
      </Drawer>
      <AppShell.Main ref={main} tabIndex={-1} className={classes.main}>
        <Container size={1440} px={0}>
          {children}
        </Container>
      </AppShell.Main>
    </AppShell>
  );
}
