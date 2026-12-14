import ReactDOM from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import { AppProviders } from './app/AppProviders';
import { router } from './app/router';
import { StatusPage } from './components/shared/StatusPage';

const root = ReactDOM.createRoot(document.getElementById('root')!);

async function start() {
  const enableMocks = (import.meta.env.VITE_ENABLE_MOCKS ?? 'true') === 'true';
  if (enableMocks) {
    const { worker } = await import('./mocks/browser');
    await worker.start({ onUnhandledFrame: 'bypass', quiet: true });
  }

  root.render(
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>
  );
}

start().catch((error: unknown) => {
  // Keep the worker startup failure available in browser diagnostics.
  // oxlint-disable-next-line no-console
  console.error('Prototype startup failed', error);
  root.render(
    <AppProviders>
      <StatusPage
        title="Não foi possível iniciar"
        message="Recarregue a página para tentar novamente."
        actionLabel="Voltar ao início"
        href="/"
      />
    </AppProviders>
  );
});
