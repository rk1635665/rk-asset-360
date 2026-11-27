import type { HostAppAPI } from '@cognite/app-sdk';
import { createContext, useContext } from 'react';

/** Host capabilities the UI uses, injected so tests don't need a Fusion host. */
export type HostActions = {
  /** Opens an https URL in a new tab through the host (never via window.location). */
  openExternal: (url: string) => Promise<void>;
};

export type NavigateExternalApi = Pick<HostAppAPI, 'navigateExternal'>;

export function createHostActions(api: NavigateExternalApi): HostActions {
  return {
    openExternal: async (url) => {
      await api.navigateExternal({ url, openInNewTab: true });
    },
  };
}

export const HostActionsContext = createContext<HostActions | null>(null);

export function useHostActions(): HostActions {
  const actions = useContext(HostActionsContext);
  if (!actions) throw new Error('useHostActions must be used inside HostActionsContext.Provider');
  return actions;
}
