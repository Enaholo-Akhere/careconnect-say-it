/** Public address of this site: canonical URLs, sitemap, links and the share card. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:5175").replace(/\/$/, "");

/** The main CareConnect web app. */
export const MAIN_SITE_URL = (process.env.NEXT_PUBLIC_MAIN_SITE_URL || "https://care-connect-ena.netlify.app").replace(/\/$/, "");

/** CareConnect's health game, linked in the footer. */
export const GAME_URL = (process.env.NEXT_PUBLIC_GAME_URL || "https://careconnect-game.netlify.app").replace(/\/$/, "");

export const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";

export const BRAND = "CareConnect";
export const PRODUCT = "Say It";
export const PRODUCT_NAME = `${BRAND} – ${PRODUCT}`;

export const DESCRIPTION =
  "Get your own link and let friends send you kind, anonymous messages. Reply in a private chat and share your favourites to WhatsApp Status. Free, by CareConnect.";

/** The site address without the protocol, as printed on cards. */
export const SITE_HOST = SITE_URL.replace(/^https?:\/\//, "");
