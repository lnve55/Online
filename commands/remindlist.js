const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const { getReminders } = require("../utils/reminders");

function msToLabel(ms) {
    const units = [
        { label: "day", ms: 86400000 },
        { label: "hour", ms: 3600000 },
        { label: "minute", ms: 60000 },
        { label: "second", ms: 1000 }
    ];
    for (const { label, ms: unit } of units) {
        const val = Math.floor(ms / unit);
        if (val >= 1) return `${val} ${label}${val !== 1 ? "s" : ""}`;
    }
    return "less than a second";
}

module.exports = {
    name: "remindlist",
    data: new SlashCommandBuilder()
        .setName("remindlist")
        .setDescription("View all your active reminders"),

    async execute(interaction) {
        const { timers, intervals } = getReminders(interaction.user.id);

        if (timers.length === 0 && intervals.length === 0) {
            return interaction.reply({
                content: "You have no active reminders. Use `/remind` or `/remindpermanent` to set one.",
                ephemeral: true
            });
        }

        const embed = new EmbedBuilder()
            .setTitle("⏰ Your Active Reminders")
            .setColor(0x5865f2)
            .setTimestamp();

        if (timers.length > 0) {
            const timerLines = timers.map((t, i) => {
                const remaining = Math.max(0, t.fireAt - Date.now());
                return `**${i + 1}.** ${t.message}\n┗ Fires in **${msToLabel(remaining)}**`;
            }).join("\n\n");
            embed.addFields({ name: "One-Time Reminders", value: timerLines });
        }

        if (intervals.length > 0) {
            const intervalLines = intervals.map((iv, i) => {
                const elapsed = Date.now() - iv.startedAt;
                const nextIn = iv.intervalMs - (elapsed % iv.intervalMs);
                return `**${i + 1}.** ${iv.message}\n┗ Repeats every **${msToLabel(iv.intervalMs)}** — next in **${msToLabel(nextIn)}**`;
            }).join("\n\n");
            embed.addFields({ name: "Permanent Reminders", value: intervalLines });
        }

        embed.setFooter({ text: "Use /clearreminder to cancel all reminders" });

        await interaction.reply({ embeds: [embed], ephemeral: true });
    }
};
