const { SlashCommandBuilder } = require("discord.js");
const { addTimer, removeTimer, countReminders, MAX_REMINDERS } = require("../utils/reminders");
const { parseTime, formatTime } = require("../utils/parseTime");
const { randomUUID } = require("crypto");

module.exports = {
    name: "remind",
    data: new SlashCommandBuilder()
        .setName("remind")
        .setDescription("Set a reminder — pings you in this channel when the timer ends")
        .addStringOption(opt =>
            opt.setName("time")
                .setDescription("Duration (e.g. 10s, 5m, 2h, 1d)")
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

        const timeStr = interaction.options.getString("time");
        const message = interaction.options.getString("message");
        const ms = parseTime(timeStr);

        if (!ms) {
            return interaction.reply({
                content: "Invalid time format. Use something like `10s`, `5m`, `2h`, or `1d`.",
                ephemeral: true
            });
        }

        const label = formatTime(timeStr);
        const id = randomUUID();
        const fireAt = Date.now() + ms;

        const timerId = setTimeout(async () => {
            try {
                const channel = interaction.channel ?? await interaction.client.channels.fetch(interaction.channelId).catch(() => null);
                if (channel) await channel.send(`⏰ <@${interaction.user.id}> Reminder: **${message}**`);
            } catch {}
            removeTimer(interaction.user.id, id);
        }, ms);

        addTimer(interaction.user.id, { id, message, fireAt, timerId });

        await interaction.reply(`Got it, <@${interaction.user.id}>! I'll remind you in **${label}**.`);
    }
};
