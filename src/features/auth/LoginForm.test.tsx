import { render } from '@test-utils';
import { fireEvent, screen } from '@testing-library/react';
import { expect, test, vi } from 'vite-plus/test';
import { LoginForm } from './LoginForm';

test('focuses the first invalid field without submitting', async () => {
  const onSubmit = vi.fn();
  render(<LoginForm initialValues={{ email: '', password: '' }} onSubmit={onSubmit} />);

  fireEvent.click(screen.getByRole('button', { name: 'Entrar' }));

  expect(await screen.findByText('Informe um e-mail válido.')).toBeVisible();
  expect(screen.getByRole('textbox', { name: 'E-mail' })).toHaveFocus();
  expect(onSubmit).not.toHaveBeenCalled();
});
