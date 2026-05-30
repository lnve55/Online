const {
Client,
Collection,
GatewayIntentBits
} = require("discord.js");

require("dotenv").config();

const client = new Client({
intents: [GatewayIntentBits.Guilds]
});

client.commands = new Collection();

require("./handlers/commandHandler")(client);
require("./handlers/eventHandler")(client);

process.on("unhandledRejection", console.error);
process.on("uncaughtException", console.error);
process.on("uncaughtExceptionMonitor", console.error);

client.login(process.env.DISCORD_TOKEN);
