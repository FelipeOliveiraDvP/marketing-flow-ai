import { Alert, Button, PasswordInput, Stack, Text, TextInput, Title } from '@mantine/core';
import { schemaResolver, useForm } from '@mantine/form';
import { type LoginInput, loginSchema } from './contract';

interface LoginFormProps {
  initialValues: LoginInput;
  isPending?: boolean;
  error?: string;
  onSubmit: (input: LoginInput) => void;
}

export function LoginForm({ initialValues, isPending, error, onSubmit }: LoginFormProps) {
  const form = useForm({
    name: 'login',
    initialValues,
    validate: schemaResolver(loginSchema, { sync: true }),
  });

  return (
    <Stack gap="lg">
      <Stack gap={4}>
        <Title order={1} size="h2">
          Entrar
        </Title>
        <Text size="sm">Use a conta de demonstração para acessar o painel.</Text>
      </Stack>
      <form
        noValidate
        onSubmit={form.onSubmit(onSubmit, (errors) =>
          form.getInputNode(Object.keys(errors)[0])?.focus()
        )}
      >
        <Stack>
          {error && (
            <Alert role="alert" color="red">
              {error}
            </Alert>
          )}
          <TextInput
            label="E-mail"
            type="email"
            autoComplete="username"
            required
            {...form.getInputProps('email')}
          />
          <PasswordInput
            label="Senha"
            autoComplete="current-password"
            required
            visibilityToggleButtonProps={{ 'aria-label': 'Alternar visibilidade da senha' }}
            {...form.getInputProps('password')}
          />
          <Button type="submit" loading={isPending} fullWidth>
            Entrar
          </Button>
        </Stack>
      </form>
    </Stack>
  );
}
