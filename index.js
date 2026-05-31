const {
Client,
Collection,
GatewayIntentBits
} = require("discord.js");
const http = require("http");

require("dotenv").config();

http.createServer((_, res) => {
    res.writeHead(200);
    res.end("OK");
}).listen(8080);

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.AutoModerationConfiguration,
        GatewayIntentBits.AutoModerationExecution
    ]
});

client.commands = new Collection();

require("./handlers/commandHandler")(client);
require("./handlers/eventHandler")(client);

process.on("unhandledRejection", (err) => {
    console.error("[unhandledRejection]", err);
});

process.on("uncaughtException", (err) => {
    console.error("[uncaughtException]", err);
});

client.login(process.env.DISCORD_TOKEN);
