import { connectToHostApp as connectToHostAppImpl } from '@cognite/app-sdk';
import type { HostAppAPI } from '@cognite/app-sdk';
import { CogniteSdkProvider, useCogniteSdk } from '@cognite/app-sdk/react';
// Import per-component, not from the `@cognite/aura/components` barrel: the
// barrel pulls in Aura's whole dependency graph (including large libraries like
// mermaid and shiki), which slows the build and can exhaust memory in CI.
import { Alert, AlertDescription } from '@cognite/aura/components/alert';
import { Loader } from '@cognite/aura/components/loader';
import type { ComponentProps } from 'react';
import { useEffect, useMemo, useState } from 'react';

import { AssetExplorer } from './components/AssetExplorer';
import { PanelErrorBoundary } from './components/PanelErrorBoundary';
import { LazyPdfDocument } from './components/preview/LazyPdfDocument';
import { PdfRendererContext } from './components/preview/pdfRenderer';
import type { RenderPdf } from './components/preview/pdfRenderer';
import { createHostActions, HostActionsContext } from './host/hostActions';
import { createServices as createLiveServices, ServicesContext } from './services/ServicesContext';
import type { CdfClient, Services } from './services/ServicesContext';
import { AssetViewStateProvider } from './state/AssetViewStateProvider';

/** The host capabilities this app uses. */
export type AppHostApi = Pick<HostAppAPI, 'syncInternalState' | 'navigateExternal'>;
type AppConnectResult = { api: AppHostApi; initialState?: string };

const renderLazyPdf: RenderPdf = (props) => <LazyPdfDocument {...props} />;

const loadingFallback = (
  <main className="flex min-h-screen items-center justify-center bg-background text-foreground">
    <div role="status" className="inline-flex items-center gap-3 text-muted-foreground">
      <Loader size={20} />
      <span>Connecting to CDF…</span>
    </div>
  </main>
);

const errorFallback = (
  <main className="flex min-h-screen items-center justify-center bg-background p-4 text-foreground">
    <Alert variant="error" className="max-w-sm">
      <AlertDescription>Couldn&apos;t connect to Fusion. Reload the app to try again.</AlertDescription>
    </Alert>
  </main>
);

type AppContentProps = {
  connection: AppConnectResult;
  createServices: (client: CdfClient) => Services;
  renderPdf: RenderPdf;
};

function AppContent({ connection, createServices, renderPdf }: AppContentProps) {
  const client = useCogniteSdk();
  const services = useMemo(() => createServices(client), [client, createServices]);
  const hostActions = useMemo(() => createHostActions(connection.api), [connection.api]);

  return (
    <ServicesContext.Provider value={services}>
      <HostActionsContext.Provider value={hostActions}>
        <PdfRendererContext.Provider value={renderPdf}>
          <AssetViewStateProvider api={connection.api} initialState={connection.initialState}>
            <PanelErrorBoundary title="My Asset 360">
              <AssetExplorer />
            </PanelErrorBoundary>
          </AssetViewStateProvider>
        </PdfRendererContext.Provider>
      </HostActionsContext.Provider>
    </ServicesContext.Provider>
  );
}

type AppProps = {
  deps?: ComponentProps<typeof CogniteSdkProvider>['deps'];
  /**
   * connectToHostApp caches its connection at module level, so this call and the
   * one CogniteSdkProvider makes share a single handshake.
   */
  connectToHostApp?: () => Promise<AppConnectResult>;
  /** Builds the data services from the authenticated client; defaults to live CDF. */
  createServices?: (client: CdfClient) => Services;
  /** Renders PDFs in the document preview; defaults to a lazily loaded pdf.js viewer. */
  renderPdf?: RenderPdf;
};

function App({
  deps,
  connectToHostApp = deps?.connectToHostApp ?? connectToHostAppImpl,
  createServices = createLiveServices,
  renderPdf = renderLazyPdf,
}: AppProps) {
  const [connection, setConnection] = useState<AppConnectResult | null>(null);
  const [connectionFailed, setConnectionFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    connectToHostApp()
      .then((result) => {
        if (!cancelled) setConnection(result);
      })
      .catch(() => {
        if (!cancelled) setConnectionFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [connectToHostApp]);

  if (connectionFailed) return errorFallback;

  return (
    <CogniteSdkProvider loadingFallback={loadingFallback} errorFallback={errorFallback} deps={deps}>
      {connection ? (
        <AppContent connection={connection} createServices={createServices} renderPdf={renderPdf} />
      ) : (
        loadingFallback
      )}
    </CogniteSdkProvider>
  );
}

export default App;
