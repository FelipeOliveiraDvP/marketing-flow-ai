import type { Meta, StoryObj } from '@storybook/react-vite';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { LoginForm } from './LoginForm';

const meta = {
  title: 'Prototype/Login form',
  component: LoginForm,
  decorators: [
    (Story) => (
      <AuthLayout>
        <Story />
      </AuthLayout>
    ),
  ],
  args: { initialValues: { email: '', password: '' }, onSubmit: () => {} },
} satisfies Meta<typeof LoginForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Error: Story = { args: { error: 'E-mail ou senha incorretos.' } };
