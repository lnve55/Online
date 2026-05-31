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

const register = ["help", "remind", "ping", "serverinfo", "userinfo", "avatar", "purge", "poll", "timezone", "stats", "invite", "8ball", "coinflip", "support"];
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
            console.log(`Registered to guild ${guildId} (instant).`);
        }

        await rest.put(Routes.applicationCommands(clientId), { body: commands });
        console.log("Registered globally (active in all servers within ~1 hour).");
    } catch (err) {
        console.error(err);
    }
})();
