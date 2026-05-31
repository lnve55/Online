const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");

module.exports = {
    name: "help",
    data: new SlashCommandBuilder()
        .setName("help")
        .setDescription("Show all available commands"),

    async execute(interaction) {
        const embed = new EmbedBuilder()
            .setColor(0x5865f2)
            .setTitle("Commands")
            .addFields(
                {
                    name: "Fun",
                    value: [
                        "`/8ball <question>` — Ask the magic 8-ball",
                        "`/coinflip` — Flip a coin",
                    ].join("\n")
                },
                {
                    name: "Reminders",
                    value: [
                        "`/remind` — Open the reminder panel (once or repeating)",
                    ].join("\n")
                },
                {
                    name: "Utility",
                    value: [
                        "`/invite` — Get a link to add Klein to another server",
                        "`/support` — Join the Klein support server",
                        "`/stats` — Bot uptime, servers, memory and versions",
                        "`/ping` — Check bot latency",
                        "`/serverinfo` — Show server details",
                        "`/userinfo [user]` — Show a user's profile",
                        "`/avatar [user]` — Get a user's full-size avatar",
                        "`/poll <question>` — Create a live yes/no poll",
                        "`/timezone set <zone>` — Set your timezone for reminders",
                        "`/timezone view` — See your current timezone",
                        "`/timezone clear` — Reset to UTC",
                    ].join("\n")
                },
                {
                    name: "Moderation",
                    value: [
                        "`/purge <amount> [user]` — Bulk delete messages (requires Manage Messages)",
                    ].join("\n")
                },
                {
                    name: "Time Format",
                    value: "`10s` · `5m` · `2h` · `1d`",
                    inline: false
                }
            )
            .setFooter({ text: "Klein" })
            .setTimestamp();

        await interaction.reply({ embeds: [embed], ephemeral: true });
    }
};
