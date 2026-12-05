// ── Registre Centralisé des Icônes & Visuels Bureau ALTER ─────────────────
// Note : ce fichier est importé uniquement par les vues Desktop / Store / CRM
// afin de garder le bundle initial de connexion minimal.

import orbBlinkImg from '../../assets/alter-orb-orange-blink.png';
import iconApps from '../../assets/icones/icons8-apps-96.png';
import iconBrainstorm from '../../assets/icones/icons8-brainstorm-96.png';
import iconCalendar from '../../assets/icones/icons8-calendar-96.png';
import iconCentralizedNetwork from '../../assets/icones/icons8-centralized-network-96.png';
import iconCheque from '../../assets/icones/icons8-cheque-96.png';
import iconContact from '../../assets/icones/icons8-contact-96.png';
import iconContactUs from '../../assets/icones/icons8-contact-us-96.png';
import iconEmail from '../../assets/icones/icons8-email-96.png';
import iconFrame from '../../assets/icones/icons8-frame-96.png';
import iconGraphReport from '../../assets/icones/icons8-graph-report-96.png';
import iconHeartPulse from '../../assets/icones/icons8-heart-with-pulse-96.png';
import iconHome from '../../assets/icones/icons8-home-96.png';
import iconIdVerified from '../../assets/icones/icons8-id-verified-96.png';
import iconLayers from '../../assets/icones/icons8-layers-96.png';
import iconMessages from '../../assets/icones/icons8-messages-96.png';
import iconPin from '../../assets/icones/icons8-pin-96.png';
import iconProfiles from '../../assets/icones/icons8-profiles-96.png';
import iconSettings from '../../assets/icones/icons8-settings-96.png';
import iconShoppingBasket from '../../assets/icones/icons8-shopping-basket-96.png';
import iconSubmitDocument from '../../assets/icones/icons8-submit-document-96.png';
import iconWallet from '../../assets/icones/icons8-wallet-96.png';

/** URL publique du logo officiel (préchargé dans index.html) */
const ALTER_LOGO_URL = '/alter-a-logo.png';

export const ALTER_ASSETS = {
  logoA: ALTER_LOGO_URL,
  orbMascot: orbBlinkImg,
  icons: {
    apps: iconApps,
    brainstorm: iconBrainstorm,
    calendar: iconCalendar,
    centralizedNetwork: iconCentralizedNetwork,
    cheque: iconCheque,
    contact: iconContact,
    contactUs: iconContactUs,
    email: iconEmail,
    frame: iconFrame,
    graphReport: iconGraphReport,
    heartPulse: iconHeartPulse,
    home: iconHome,
    idVerified: iconIdVerified,
    layers: iconLayers,
    messages: iconMessages,
    pin: iconPin,
    profiles: iconProfiles,
    settings: iconSettings,
    shoppingBasket: iconShoppingBasket,
    submitDocument: iconSubmitDocument,
    wallet: iconWallet,
  },
} as const;

let preloadPromise: Promise<void> | null = null;

/**
 * Précharge et décode en mémoire toutes les icônes (Phase 0 + catalogue Store) et la mascotte IA
 * pour un rendu instantané sans flash au montage du Bureau et du Magasin d'applications.
 */
export function preloadDesktopAssets(): Promise<void> {
  if (preloadPromise) return preloadPromise;
  if (typeof window === 'undefined' || typeof Image === 'undefined') {
    preloadPromise = Promise.resolve();
    return preloadPromise;
  }

  const urls: string[] = [ALTER_ASSETS.orbMascot, ...Object.values(ALTER_ASSETS.icons)];

  preloadPromise = Promise.all(
    urls.map(
      (src) =>
        new Promise<void>((resolve) => {
          const img = new Image();
          img.decoding = 'async';
          img.onload = () => resolve();
          img.onerror = () => resolve();
          img.src = src;
          if (typeof img.decode === 'function') {
            img.decode().then(resolve).catch(resolve);
          }
        })
    )
  ).then(() => undefined);

  return preloadPromise;
}
