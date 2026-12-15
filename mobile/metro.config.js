// The app reuses the website's calculation code instead of keeping a copy.
// Those files live one folder up, outside this project, so Metro (the
// bundler) has to be told to watch them.
const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");

const config = getDefaultConfig(__dirname);
const webRoot = path.resolve(__dirname, "..");

config.watchFolders = [path.join(webRoot, "app/tools"), path.join(webRoot, "lib")];
// Website files have no node_modules of their own here; resolve from the app's.
config.resolver.nodeModulesPaths = [path.join(__dirname, "node_modules")];

// The website's tool list (lib/tools.ts) imports its icons from the web icon
// package. The native package has the same icons under the same names.
config.resolver.resolveRequest = (context, moduleName, platform) =>
  context.resolveRequest(
    context,
    moduleName === "lucide-react" ? "lucide-react-native" : moduleName,
    platform,
  );

module.exports = config;
