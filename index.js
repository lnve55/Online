const {
Client,
Collection,
GatewayIntentBits
} = require("discord.js");

require("dotenv").config();

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages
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
