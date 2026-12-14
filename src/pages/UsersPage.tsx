import { useEffect, useRef, useState } from 'react';
import { IconPlus } from '@tabler/icons-react';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Alert,
  Button,
  Divider,
  Group,
  NativeSelect,
  Pagination,
  Paper,
  Skeleton,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { defaultPageSize, maxPageSize } from '../api/contract';
import { ApiError } from '../api/response';
import { listUsers } from '../features/users/api';
import type { UserListQuery } from '../features/users/contract';
import { UserDialogs, type UserDialog } from '../features/users/UserDialogs';
import { defaultUserFilters, UserFilters } from '../features/users/UserFilters';
import { UserList } from '../features/users/UserList';

const usersQueryKey = ['users'] as const;
const successMessages = {
  create: 'Usuário cadastrado.',
  edit: 'Usuário atualizado.',
  delete: 'Usuário excluído.',
};
const pageSizeOptions = [10, defaultPageSize, 50, maxPageSize].map((value) => ({
  value: String(value),
  label: `${value} por página`,
}));
const paginationLabels = {
  first: 'Primeira página',
  last: 'Última página',
  previous: 'Página anterior',
  next: 'Próxima página',
};

export function UsersPage() {
  const queryClient = useQueryClient();
  const newUserButton = useRef<HTMLButtonElement>(null);
  const [dialog, setDialog] = useState<UserDialog | null>(null);
  const [params, setParams] = useState<UserListQuery>({
    ...defaultUserFilters,
    page: 1,
    page_size: 10,
  });
  const query = useQuery({
    queryKey: [...usersQueryKey, params],
    queryFn: ({ signal }) => listUsers(params, signal),
    placeholderData: keepPreviousData,
    retry: (count, error) => !(error instanceof ApiError && error.status < 500) && count < 1,
  });

  const data = query.data;
  const lastPage = data ? Math.max(1, Math.ceil(data.total / data.page_size)) : 1;

  useEffect(() => {
    if (data && !query.isPlaceholderData && data.page > lastPage) {
      setParams((current) => ({ ...current, page: lastPage }));
    }
  }, [data, lastPage, query.isPlaceholderData]);

  const isMovingPage = query.isPlaceholderData || (data !== undefined && data.page > lastPage);
  const hasFilters = Boolean(params.search || params.status);

  return (
    <Stack gap="lg" maw={1280} mx="auto">
      <Group justify="space-between" align="start">
        <Stack gap={4}>
          <Title order={1}>Usuários</Title>
          <Text size="sm" maw="65ch">
            Dados fictícios para testar o cadastro. As alterações são descartadas ao recarregar a
            página.
          </Text>
        </Stack>
        <Button
          ref={newUserButton}
          leftSection={<IconPlus size={18} aria-hidden="true" />}
          onClick={() => setDialog({ kind: 'create' })}
        >
          Novo usuário
        </Button>
      </Group>

      <Paper withBorder component="section" aria-labelledby="user-list-heading">
        <Stack gap="sm" p="md">
          <Title order={2} id="user-list-heading" size="h4">
            Lista de usuários
          </Title>
          <UserFilters
            applied={params}
            onApply={(filters) =>
              setParams((current) => ({ ...filters, page: 1, page_size: current.page_size }))
            }
          />
        </Stack>
        <div aria-busy={query.isFetching}>
          {query.isPending && (
            <Stack gap="xs" p="md" aria-hidden="true">
              {Array.from({ length: 5 }, (_, index) => (
                <Skeleton key={index} height={36} />
              ))}
            </Stack>
          )}
          {query.isError && (
            <Stack p="md" align="start">
              <Alert color="red" role="alert" w="100%">
                {query.error instanceof ApiError
                  ? query.error.message
                  : 'Não foi possível carregar os usuários.'}
              </Alert>
              <Button
                variant="default"
                loading={query.isFetching}
                onClick={() => void query.refetch()}
              >
                Tentar novamente
              </Button>
            </Stack>
          )}
          {!query.isError &&
            data &&
            (data.items.length > 0 ? (
              <UserList
                users={data.items}
                disabled={isMovingPage}
                onEdit={(user) => setDialog({ kind: 'edit', user })}
                onDelete={(user) => setDialog({ kind: 'delete', user })}
              />
            ) : (
              !isMovingPage && (
                <Stack gap={4} p="xl" align="center" ta="center">
                  <Text fw={600}>
                    {hasFilters ? 'Nenhum usuário encontrado' : 'Nenhum usuário cadastrado'}
                  </Text>
                  <Text size="sm">
                    {hasFilters
                      ? 'Ajuste ou limpe os filtros para ver mais resultados.'
                      : 'Use Novo usuário para fazer o primeiro cadastro.'}
                  </Text>
                </Stack>
              )
            ))}
        </div>
        <Divider />
        <Group justify="space-between" px="md" py="sm">
          <Text size="sm" role="status">
            {query.isPending || isMovingPage
              ? 'Carregando usuários…'
              : !query.isError &&
                data &&
                (data.total > 0
                  ? `Exibindo ${(data.page - 1) * data.page_size + 1}–${(data.page - 1) * data.page_size + data.items.length} de ${data.total}`
                  : '0 usuários')}
          </Text>
          <Group gap="sm">
            <NativeSelect
              size="sm"
              w={128}
              aria-label="Usuários por página"
              data={pageSizeOptions}
              value={String(params.page_size)}
              onChange={(event) => {
                const pageSize = Number(event.currentTarget.value);
                setParams((current) => ({ ...current, page: 1, page_size: pageSize }));
              }}
            />
            {data && !query.isError && lastPage > 1 && (
              <Pagination
                aria-label="Paginação de usuários"
                role="navigation"
                total={lastPage}
                value={Math.min(params.page, lastPage)}
                onChange={(page) => setParams((current) => ({ ...current, page }))}
                size="sm"
                siblings={0}
                gap={4}
                getItemProps={(page) => ({ 'aria-label': `Página ${page}` })}
                getControlProps={(control) => ({ 'aria-label': paginationLabels[control] })}
              />
            )}
          </Group>
        </Group>
      </Paper>

      <UserDialogs
        dialog={dialog}
        onClose={() => setDialog(null)}
        onChanged={async (kind) => {
          await queryClient.invalidateQueries({ queryKey: usersQueryKey });
          notifications.show({ message: successMessages[kind] });
        }}
        onSuccessFocus={() => newUserButton.current?.focus()}
      />
    </Stack>
  );
}
