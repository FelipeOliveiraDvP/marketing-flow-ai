import { IconPencil, IconTrash } from '@tabler/icons-react';
import { ActionIcon, Badge, Box, Group, Stack, Table, Text } from '@mantine/core';
import type { User } from './contract';
import { statusLabels } from './presentation';

interface UserListProps {
  users: User[];
  disabled?: boolean;
  onEdit: (user: User) => void;
  onDelete: (user: User) => void;
}

const dateFormat = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'medium', timeZone: 'UTC' });

function UserIdentity({ user }: { user: User }) {
  return (
    <Stack gap={2} miw={0} style={{ overflowWrap: 'anywhere' }}>
      <Text fw={600}>{user.name}</Text>
      <Text size="sm">{user.email}</Text>
    </Stack>
  );
}

function UserStatus({ status }: { status: User['status'] }) {
  return (
    <Badge
      variant="light"
      color={status === 'active' ? 'green' : 'gray'}
      c={
        status === 'active'
          ? 'light-dark(var(--mantine-color-green-9), var(--mantine-color-green-3))'
          : undefined
      }
      tt="none"
    >
      {statusLabels[status]}
    </Badge>
  );
}

function UserActions({
  user,
  disabled,
  onEdit,
  onDelete,
}: Omit<UserListProps, 'users'> & { user: User }) {
  return (
    <Group gap={4} wrap="nowrap" justify="flex-end">
      <ActionIcon
        variant="subtle"
        size={44}
        aria-label={`Editar ${user.name}`}
        disabled={disabled}
        onClick={() => onEdit(user)}
      >
        <IconPencil size={18} aria-hidden="true" />
      </ActionIcon>
      <ActionIcon
        variant="subtle"
        size={44}
        color="red"
        aria-label={`Excluir ${user.name}`}
        disabled={disabled}
        onClick={() => onDelete(user)}
      >
        <IconTrash size={18} aria-hidden="true" />
      </ActionIcon>
    </Group>
  );
}

export function UserList({ users, ...actions }: UserListProps) {
  return (
    <>
      <Table
        visibleFrom="md"
        aria-label="Usuários cadastrados"
        horizontalSpacing="md"
        verticalSpacing="xs"
        highlightOnHover
      >
        <Table.Thead bg="var(--mantine-color-default-hover)">
          <Table.Tr>
            <Table.Th scope="col">Nome e e-mail</Table.Th>
            <Table.Th scope="col">Situação</Table.Th>
            <Table.Th scope="col">Data de cadastro</Table.Th>
            <Table.Th scope="col" ta="right">
              Ações
            </Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {users.map((user) => (
            <Table.Tr key={user.id}>
              <Table.Td>
                <UserIdentity user={user} />
              </Table.Td>
              <Table.Td>
                <UserStatus status={user.status} />
              </Table.Td>
              <Table.Td>
                <Text size="sm" component="time" dateTime={user.created_at}>
                  {dateFormat.format(new Date(user.created_at))}
                </Text>
              </Table.Td>
              <Table.Td>
                <UserActions user={user} {...actions} />
              </Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>
      <Stack
        component="ul"
        role="list"
        aria-label="Usuários cadastrados"
        hiddenFrom="md"
        p={0}
        m={0}
        gap={0}
      >
        {users.map((user) => (
          <Box
            component="li"
            key={user.id}
            px="md"
            py="xs"
            style={{
              listStyle: 'none',
              borderTop: '1px solid var(--mantine-color-default-border)',
            }}
          >
            <Group justify="space-between" align="start" wrap="nowrap">
              <UserIdentity user={user} />
              <UserStatus status={user.status} />
            </Group>
            <Group justify="space-between" gap="xs">
              <Text size="xs">
                Cadastro:{' '}
                <time dateTime={user.created_at}>
                  {dateFormat.format(new Date(user.created_at))}
                </time>
              </Text>
              <UserActions user={user} {...actions} />
            </Group>
          </Box>
        ))}
      </Stack>
    </>
  );
}
