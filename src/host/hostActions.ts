import type { HostAppAPI } from '@cognite/app-sdk';
import { createContext, useContext } from 'react';

/** Host capabilities the UI uses, injected so tests don't need a Fusion host. */
export type HostActions = {
  /** Opens an https URL in a new tab through the host (never via window.location). */
  openExternal: (url: string) => Promise<void>;
  /** Opens the Fusion Atlas (EOS) sidebar. */
  openAtlas: () => Promise<void>;
  /** Opens the Atlas sidebar and starts a new conversation with `message`. */
  askAtlas: (message: string) => Promise<void>;
};

export type HostActionsApi = Pick<HostAppAPI, 'navigateExternal' | 'sendAgentLayoutMode' | 'sendAgentMessage'>;

export function createHostActions(api: HostActionsApi): HostActions {
  return {
    openExternal: async (url) => {
      await api.navigateExternal({ url, openInNewTab: true });
    },
    openAtlas: async () => {
      await api.sendAgentLayoutMode({ mode: 'sidebar' });
    },
    askAtlas: async (message) => {
      await api.sendAgentLayoutMode({ mode: 'sidebar' });
      await api.sendAgentMessage({ message, newSession: true });
    },
  };
}

export const HostActionsContext = createContext<HostActions | null>(null);

export function useHostActions(): HostActions {
  const actions = useContext(HostActionsContext);
  if (!actions) throw new Error('useHostActions must be used inside HostActionsContext.Provider');
  return actions;
}
