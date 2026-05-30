const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");

module.exports = {
    name: "help",
    data: new SlashCommandBuilder()
        .setName("help")
        .setDescription("Show all available commands"),

    async execute(interaction) {
        const embed = new EmbedBuilder()
            .setTitle("📋 Commands")
            .setColor(0x5865f2)
            .addFields(
                {
                    name: "⏰ Reminders",
                    value: [
                        "`/remindme` — Set a reminder (choose once or permanent from a menu)",
                        "`/remind` — One-time reminder — pings you when the timer ends",
                        "`/remindpermanent` — Repeating reminder — pings you every interval",
                        "`/remindlist` — View all your active reminders",
                        "`/clearreminder` — Cancel one or all of your reminders",
                    ].join("\n")
                },
                {
                    name: "🔧 General",
                    value: [
                        "`/help` — Show this list",
                        "`/interface` — Open the interactive reminder panel",
                    ].join("\n")
                }
            )
            .addFields({ name: "⏱ Time Format", value: "`10s` · `5m` · `2h` · `1d`" })
            .setFooter({ text: "Max 10 active reminders per user" })
            .setTimestamp();

        await interaction.reply({ embeds: [embed], ephemeral: true });
    }
};
