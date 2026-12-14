import type { ReactNode } from 'react';
import { Center, Paper } from '@mantine/core';
import classes from './AuthLayout.module.css';

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <Center
      component="main"
      className={classes.root}
      px="md"
      py="xl"
      bg="var(--mantine-color-default-hover)"
    >
      <Paper withBorder w="100%" maw={416} p={{ base: 'lg', sm: 'xl' }}>
        {children}
      </Paper>
    </Center>
  );
}
