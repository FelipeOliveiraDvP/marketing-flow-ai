import { lazy, Suspense, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  createBrowserRouter,
  Navigate,
  Outlet,
  useMatch,
  useNavigate,
  useOutletContext,
} from 'react-router-dom';
import { Text } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { ApiError } from '../api/response';
import { AuthLayout } from '../components/layout/AuthLayout';
import { PrivateLayout } from '../components/layout/PrivateLayout';
import { StatusPage } from '../components/shared/StatusPage';
import type { Session } from '../features/auth/contract';
import { demoCredentials } from '../features/auth/demoCredentials';
import { login } from '../features/auth/login';
import { LoginForm } from '../features/auth/LoginForm';
import { sessionStore } from '../features/auth/sessionStorage';
import { UsersPage } from '../pages/UsersPage';

const DashboardPage = lazy(async () => ({
  default: (await import('../pages/DashboardPage')).DashboardPage,
}));

interface SessionContext {
  session: Session | null;
  updateSession: (session: Session | null) => void;
}

function SessionRoute() {
  const [session, setSession] = useState(() => sessionStore.read());

  function updateSession(nextSession: Session | null) {
    sessionStore.write(nextSession);
    setSession(nextSession);
  }

  return <Outlet context={{ session, updateSession } satisfies SessionContext} />;
}

function LoginRoute() {
  const { session, updateSession } = useOutletContext<SessionContext>();
  const mutation = useMutation({ mutationFn: login });

  if (session) {
    return <Navigate to="/dashboard" replace />;
  }

  let error: string | undefined;
  if (mutation.isError) {
    error =
      mutation.error instanceof ApiError
        ? mutation.error.message
        : 'Não foi possível entrar. Tente novamente.';
  }

  return (
    <AuthLayout>
      <LoginForm
        initialValues={demoCredentials}
        isPending={mutation.isPending}
        error={error}
        onSubmit={(input) =>
          mutation.mutate(input, {
            onSuccess: (nextSession) => {
              updateSession(nextSession);
              notifications.show({ message: 'Você entrou com sucesso.' });
            },
          })
        }
      />
    </AuthLayout>
  );
}

function PrivateRoute() {
  const { session, updateSession } = useOutletContext<SessionContext>();
  const isUsersPage = useMatch('/users');
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  return (
    <PrivateLayout
      activePage={isUsersPage ? 'users' : 'dashboard'}
      userName={session.user.name}
      onNavigate={(target) => navigate(`/${target}`)}
      onLogout={() => {
        queryClient.clear();
        notifications.clean();
        updateSession(null);
      }}
    >
      <Outlet context={session} />
    </PrivateLayout>
  );
}

export const router = createBrowserRouter([
  {
    element: <SessionRoute />,
    errorElement: (
      <StatusPage
        title="Algo deu errado"
        message="Não foi possível carregar esta página."
        actionLabel="Voltar ao início"
        href="/"
      />
    ),
    children: [
      { index: true, element: <Navigate to="/login" replace /> },
      { path: '/login', element: <LoginRoute /> },
      {
        element: <PrivateRoute />,
        children: [
          {
            path: '/dashboard',
            element: (
              <Suspense
                fallback={
                  <Text role="status" c="dimmed">
                    Carregando o painel…
                  </Text>
                }
              >
                <DashboardPage />
              </Suspense>
            ),
          },
          { path: '/users', element: <UsersPage /> },
        ],
      },
      {
        path: '*',
        element: (
          <StatusPage
            title="Página não encontrada"
            message="Confira o endereço ou volte ao início."
            actionLabel="Voltar ao início"
            href="/"
          />
        ),
      },
    ],
  },
]);
