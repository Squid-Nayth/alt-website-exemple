import { IS_BACKEND_CONNECTED } from '../config/env';
import { apiRequest } from './client';
import { API_ENDPOINTS } from './endpoints';

/**
 * Service Assistant IA contextuel par Workspace.
 */
export const aiService = {
  /** POST /ai/chat (X-Alter-Workspace) → { reply: string } */
  async sendPrompt(prompt: string, workspaceId?: string): Promise<string> {
    if (IS_BACKEND_CONNECTED && workspaceId) {
      const data = await apiRequest<{ reply: string }>(API_ENDPOINTS.AI.CHAT, {
        method: 'POST',
        body: { prompt },
        workspaceId,
      });
      return data.reply;
    }

    const lower = prompt.toLowerCase();
    if (lower.includes('client') || lower.includes('jersey')) {
      return 'Oui, vous avez 3 clients actifs enregistrés dans la région de New Jersey (Acme Corp, Nova Ltd, Solis Inc).';
    }
    if (lower.includes('agenda') || lower.includes('planning')) {
      return "Votre agenda pour aujourd'hui : 14h00 Revue Sprint • 16h30 Démo Client • 18h00 Synchronisation Équipe.";
    }
    if (lower.includes('crm') || lower.includes('lead') || lower.includes('vente') || lower.includes('opportunit')) {
      return "L'application CRM comptabilise 18 opportunités actives pour un montant global de 253 300 €.";
    }
    if (lower.includes('helpdesk') || lower.includes('ticket') || lower.includes('support')) {
      return 'Il y a 3 tickets HelpDesk ouverts, dont 1 prioritaire (#HD-204) actuellement pris en charge.';
    }
    if (lower.includes('automatisation') || lower.includes('workflow') || lower.includes('scenario')) {
      return "4 scénarios d'automatisation sont actifs et surveillent les flux de données en temps réel.";
    }
    return 'Tout à fait ! Vos serveurs DE-001 et DE-002 fonctionnent à 100% sans interruption.';
  },
};
