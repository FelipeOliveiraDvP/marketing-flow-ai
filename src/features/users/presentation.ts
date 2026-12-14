import type { User } from './contract';

export const statusLabels = {
  active: 'Ativo',
  inactive: 'Inativo',
} satisfies Record<User['status'], string>;

export const statusOptions = Object.entries(statusLabels).map(([value, label]) => ({
  value,
  label,
}));
