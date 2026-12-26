// La version web installable est servie sous /app : WEB_BASE=/app au moment de l’export.
module.exports = ({ config }) => ({
  ...config,
  experiments: { ...(config.experiments ?? {}), ...(process.env.WEB_BASE ? { baseUrl: process.env.WEB_BASE } : {}) },
});
