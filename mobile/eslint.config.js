// The app's own lint rules (Expo's defaults). Without this file ESLint would
// fall back to the website's config in the folder above, which skips mobile/.
const { defineConfig } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");

module.exports = defineConfig([expoConfig, { ignores: ["dist/*", ".expo/*"] }]);
