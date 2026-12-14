import type { User } from '../features/users/contract';

const names = [
  'Ana Almeida',
  'Bruno Azevedo',
  'Camila Barros',
  'Daniel Batista',
  'Elisa Campos',
  'Felipe Cardoso',
  'Gabriela Carvalho',
  'Henrique Castro',
  'Isabela Costa',
  'João Dias',
  'Larissa Duarte',
  'Lucas Freitas',
  'Mariana Gomes',
  'Nicolas Leite',
  'Olívia Lima',
  'Paulo Lopes',
  'Rafaela Machado',
  'Ricardo Melo',
  'Sílvia Mendes',
  'Thiago Monteiro',
  'Valéria Moraes',
  'Vinícius Moura',
  'Yasmin Nunes',
  'André Oliveira',
  'Bianca Pereira',
  'Caio Pinto',
  'Débora Ramos',
  'Eduardo Reis',
  'Fernanda Ribeiro',
  'Gustavo Rocha',
  'Helena Santos',
  'Inês Silva',
  'Júlia Soares',
  'Luís Souza',
  'Marcela Teixeira',
  'Natália Vieira',
];

export const usersSeed: User[] = names.map((name, index) => ({
  id: String(index + 1),
  name,
  email: `${name
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(' ', '.')}@example.com`,
  status: index % 4 === 3 ? 'inactive' : 'active',
  created_at: new Date(Date.UTC(2026, 0, index + 1)).toISOString(),
}));
