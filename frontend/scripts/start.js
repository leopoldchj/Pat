// react-scripts 5 configures webpack-dev-server 4, whose versions all have known
// vulnerabilities. This adapts its options to version 5, then starts it as usual.
// Delete this file, and the related overrides, when react-scripts is replaced.
process.env.NODE_ENV = "development"

// Must be loaded first: it reads the .env files used by the configuration
require("react-scripts/config/env")

const WebpackDevServer = require("webpack-dev-server")
const configPath = require.resolve("react-scripts/config/webpackDevServer.config")
const createVersion4Config = require(configPath)

function createVersion5Config(...args) {
    const { https, onBeforeSetupMiddleware, onAfterSetupMiddleware, ...config } = createVersion4Config(...args)

    return {
        ...config,
        server: https ? { type: "https", options: https === true ? {} : https } : "http",
        setupMiddlewares: (middlewares, devServer) => {
            onBeforeSetupMiddleware(devServer)
            // Version 4 ran this hook after its own middlewares
            onAfterSetupMiddleware({ app: { use: (middleware) => middlewares.push(middleware) } })
            return middlewares
        },
    }
}

require.cache[configPath].exports = createVersion5Config

// Renamed in version 5, still called by react-scripts on Ctrl+C
WebpackDevServer.prototype.close = function close() {
    this.stopCallback()
}

require("react-scripts/scripts/start")
