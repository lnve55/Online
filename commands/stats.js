const { SlashCommandBuilder, EmbedBuilder, MessageFlags, version: djsVersion } = require("discord.js");

const startedAt = Date.now();

function formatUptime(ms) {
    const s = Math.floor(ms / 1000);
    const d = Math.floor(s / 86400);
    const h = Math.floor((s % 86400) / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    const parts = [];
    if (d) parts.push(`${d}d`);
    if (h) parts.push(`${h}h`);
    if (m) parts.push(`${m}m`);
    parts.push(`${sec}s`);
    return parts.join(" ");
}

module.exports = {
    name: "stats",
    data: new SlashCommandBuilder()
        .setName("stats")
        .setDescription("Show bot statistics"),

    async execute(interaction) {
        await interaction.deferReply({ flags: MessageFlags.Ephemeral });

        const client = interaction.client;
        const uptime = formatUptime(Date.now() - startedAt);
        const mem = (process.memoryUsage().heapUsed / 1024 / 1024).toFixed(1);
        const totalMem = (process.memoryUsage().heapTotal / 1024 / 1024).toFixed(1);
        const servers = client.guilds.cache.size;
        const users = client.guilds.cache.reduce((acc, g) => acc + g.memberCount, 0);
        const ws = client.ws.ping;
        const nodeVer = process.version;

        const embed = new EmbedBuilder()
            .setColor(0x5865f2)
            .setTitle("Bot Stats")
            .setThumbnail(client.user.displayAvatarURL({ size: 128 }))
            .addFields(
                { name: "Uptime", value: uptime, inline: true },
                { name: "Ping", value: `${ws}ms`, inline: true },
                { name: "Memory", value: `${mem} / ${totalMem} MB`, inline: true },
                { name: "Servers", value: `${servers}`, inline: true },
                { name: "Users", value: `${users.toLocaleString()}`, inline: true },
                { name: "Commands", value: `${client.commands.size}`, inline: true },
                { name: "Node.js", value: nodeVer, inline: true },
                { name: "Discord.js", value: `v${djsVersion}`, inline: true },
                { name: "Online Since", value: `<t:${Math.floor(startedAt / 1000)}:F>`, inline: false }
            )
            .setFooter({ text: "Klein" })
            .setTimestamp();

        await interaction.editReply({ embeds: [embed] });
    }
};
