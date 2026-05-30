const { SlashCommandBuilder } = require("discord.js");
const { getReminders } = require("../utils/reminders");
const { parseTime, formatTime } = require("../utils/parseTime");

module.exports = {
    name: "remindpermanent",
    data: new SlashCommandBuilder()
        .setName("remindpermanent")
        .setDescription("Set a repeating reminder — pings you every interval until cleared")
        .addStringOption(opt =>
            opt.setName("interval")
                .setDescription("How often to remind you (e.g. 10s, 5m, 2h, 1d)")
                .setRequired(true))
        .addStringOption(opt =>
            opt.setName("message")
                .setDescription("What to remind you about")
                .setRequired(true)),

    async execute(interaction) {
        const intervalStr = interaction.options.getString("interval");
        const message = interaction.options.getString("message");
        const ms = parseTime(intervalStr);

        if (!ms) {
            return interaction.reply({
                content: "Invalid time format. Use something like `10s`, `5m`, `2h`, or `1d`.",
                ephemeral: true
            });
        }

        const label = formatTime(intervalStr);
        await interaction.reply(
            `🔁 <@${interaction.user.id}> Permanent reminder set! I'll ping you every **${label}**.\nUse \`/clearreminder\` to stop it.`
        );

        const entry = getReminders(interaction.user.id);
        const interval = setInterval(async () => {
            try {
                await interaction.channel.send(
                    `🔔 <@${interaction.user.id}> Reminder: **${message}**`
                );
            } catch {}
        }, ms);

        entry.intervals.push(interval);
    }
};
