const { SlashCommandBuilder } = require("discord.js");
const { addInterval, countReminders, MAX_REMINDERS } = require("../utils/reminders");
const { parseTime, formatTime } = require("../utils/parseTime");
const { randomUUID } = require("crypto");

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
        if (countReminders(interaction.user.id) >= MAX_REMINDERS) {
            return interaction.reply({
                content: `You've hit the limit of **${MAX_REMINDERS} active reminders**. Use \`/clearreminder\` to free some up.`,
                ephemeral: true
            });
        }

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
        const id = randomUUID();

        const intervalId = setInterval(async () => {
            try {
                const channel = interaction.channel ?? await interaction.client.channels.fetch(interaction.channelId).catch(() => null);
                if (channel) await channel.send(`🔔 <@${interaction.user.id}> Reminder: **${message}**`);
            } catch {}
        }, ms);

        addInterval(interaction.user.id, {
            id,
            message,
            intervalMs: ms,
            startedAt: Date.now(),
            intervalId
        });

        await interaction.reply(
            `🔁 <@${interaction.user.id}> Permanent reminder set! I'll ping you every **${label}**.\nUse \`/clearreminder\` to stop it.`
        );
    }
};
