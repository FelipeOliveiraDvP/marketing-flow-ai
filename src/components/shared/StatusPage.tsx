import { Button, Stack, Text, Title } from '@mantine/core';
import { AuthLayout } from '../layout/AuthLayout';

interface StatusPageProps {
  title: string;
  message: string;
  actionLabel: string;
  href: string;
}

export function StatusPage({ title, message, actionLabel, href }: StatusPageProps) {
  return (
    <AuthLayout>
      <Stack align="flex-start">
        <Title order={1} size="h2">
          {title}
        </Title>
        <Text>{message}</Text>
        <Button component="a" href={href}>
          {actionLabel}
        </Button>
      </Stack>
    </AuthLayout>
  );
}
