require("dotenv").config();
const { REST, Routes } = require("discord.js");
const path = require("path");

const token = process.env.DISCORD_TOKEN;
const clientId = process.env.CLIENT_ID;
const guildId = process.env.GUILD_ID;

if (!token || !clientId) {
    console.error("Missing DISCORD_TOKEN or CLIENT_ID in .env");
    process.exit(1);
}

const register = ["help", "remind", "automod"];
// automod.js exports as "modtools" to avoid Discord's reserved "automod" name
const commands = register.map(name => {
    const command = require(path.join(__dirname, "commands", name));
    return command.data.toJSON();
});

const rest = new REST({ version: "10" }).setToken(token);

(async () => {
    try {
        console.log(`Registering ${commands.length} slash command(s)...`);
        if (guildId) {
            await rest.put(Routes.applicationGuildCommands(clientId, guildId), { body: commands });
            console.log(`Commands registered to guild ${guildId} (instant).`);
        } else {
            await rest.put(Routes.applicationCommands(clientId), { body: commands });
            console.log("Commands registered globally (may take up to 1 hour).");
        }
    } catch (err) {
        console.error(err);
    }
})();
