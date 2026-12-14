import { useState } from 'react';
import { IconSearch } from '@tabler/icons-react';
import { Button, Flex, Group, NativeSelect, TextInput } from '@mantine/core';
import type { UserListQuery } from './contract';
import { statusOptions } from './presentation';

type UserFiltersValue = Pick<UserListQuery, 'search' | 'status' | 'order_by' | 'sort_direction'>;

const sortOptions = {
  oldest: { label: 'Data mais antiga', order_by: 'created_at', sort_direction: 'asc' },
  newest: { label: 'Data mais nova', order_by: 'created_at', sort_direction: 'desc' },
  name_asc: { label: 'Nome de A a Z', order_by: 'name', sort_direction: 'asc' },
  name_desc: { label: 'Nome de Z a A', order_by: 'name', sort_direction: 'desc' },
} as const;

const sortSelectOptions = Object.entries(sortOptions).map(([value, { label }]) => ({
  value,
  label,
}));

export const defaultUserFilters: UserFiltersValue = {
  order_by: 'created_at',
  sort_direction: 'asc',
};

interface UserFiltersProps {
  applied: UserFiltersValue;
  onApply: (filters: UserFiltersValue) => void;
}

export function UserFilters({ applied, onApply }: UserFiltersProps) {
  const [search, setSearch] = useState(applied.search ?? '');
  const [status, setStatus] = useState<NonNullable<UserFiltersValue['status']> | ''>(
    applied.status ?? ''
  );
  const [sort, setSort] = useState(() => {
    const option = Object.entries(sortOptions).find(
      ([, value]) =>
        value.order_by === applied.order_by && value.sort_direction === applied.sort_direction
    );
    return (option?.[0] ?? 'oldest') as keyof typeof sortOptions;
  });

  const hasFilters = search || status || sort !== 'oldest' || applied.search || applied.status;

  return (
    <form
      aria-label="Filtros de usuários"
      onSubmit={(event) => {
        event.preventDefault();
        const { order_by, sort_direction } = sortOptions[sort];
        onApply({
          search: search.trim() || undefined,
          status: status || undefined,
          order_by,
          sort_direction,
        });
      }}
    >
      <Flex
        gap="sm"
        direction={{ base: 'column', lg: 'row' }}
        align={{ base: 'stretch', lg: 'end' }}
      >
        <TextInput
          label="Buscar por nome ou e-mail"
          leftSection={<IconSearch size={16} aria-hidden="true" />}
          value={search}
          onChange={(event) => setSearch(event.currentTarget.value)}
          maxLength={100}
          flex={1}
        />
        <Flex gap="sm" w={{ base: '100%', lg: 300 }}>
          <NativeSelect
            label="Situação"
            data={[{ value: '', label: 'Todas' }, ...statusOptions]}
            value={status}
            onChange={(event) => setStatus(event.currentTarget.value as typeof status)}
            flex={1}
            miw={0}
          />
          <NativeSelect
            label="Ordenar por"
            data={sortSelectOptions}
            value={sort}
            onChange={(event) => setSort(event.currentTarget.value as typeof sort)}
            flex={1.4}
            miw={0}
          />
        </Flex>
        <Group gap="xs">
          <Button type="submit" variant="default">
            Aplicar filtros
          </Button>
          <Button
            type="button"
            variant="subtle"
            disabled={
              !hasFilters && applied.sort_direction === 'asc' && applied.order_by === 'created_at'
            }
            onClick={() => {
              setSearch('');
              setStatus('');
              setSort('oldest');
              onApply(defaultUserFilters);
            }}
          >
            Limpar
          </Button>
        </Group>
      </Flex>
    </form>
  );
}
