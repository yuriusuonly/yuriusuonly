/**
 * Client-visible app metadata sourced from `EXPO_PUBLIC_*` environment variables.
 * @module shared/config
 */

/**
 * Title and description pulled from the `.env` file via `EXPO_PUBLIC_*` vars.
 *
 * @typedef {object} AppConfig
 * @property {string} [title] App/site title (`EXPO_PUBLIC_TITLE`).
 * @property {string} [description] App/site description (`EXPO_PUBLIC_DESCRIPTION`).
 */

/**
 * Default shared config consumed by routes and documents.
 *
 * @type {AppConfig}
 */
const config = {
  title: process.env.EXPO_PUBLIC_TITLE,
  description: process.env.EXPO_PUBLIC_DESCRIPTION
};

export default config;
