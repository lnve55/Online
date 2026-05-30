const { SlashCommandBuilder } = require("discord.js");
const { clearReminders, clearSingle, countReminders } = require("../utils/reminders");

module.exports = {
    name: "clearreminder",
    data: new SlashCommandBuilder()
        .setName("clearreminder")
        .setDescription("Clear one or all of your active reminders")
        .addIntegerOption(opt =>
            opt.setName("number")
                .setDescription("Reminder number to cancel (from /remindlist) — leave blank to clear all")
                .setMinValue(1)
                .setRequired(false)),

    async execute(interaction) {
        const number = interaction.options.getInteger("number");

        if (number !== null) {
            const total = countReminders(interaction.user.id);
            if (total === 0) {
                return interaction.reply({
                    content: "You have no active reminders to clear.",
                    ephemeral: true
                });
            }
            if (number > total) {
                return interaction.reply({
                    content: `Invalid number. You only have **${total}** active reminder(s). Use \`/remindlist\` to see them.`,
                    ephemeral: true
                });
            }

            const removed = clearSingle(interaction.user.id, number);
            return interaction.reply({
                content: `✅ Reminder #${number} cancelled: **${removed.message}**`,
                ephemeral: true
            });
        }

        const count = clearReminders(interaction.user.id);
        if (count === 0) {
            return interaction.reply({
                content: "You have no active reminders to clear.",
                ephemeral: true
            });
        }

        await interaction.reply(
            `✅ <@${interaction.user.id}> All **${count}** reminder(s) cleared.`
        );
    }
};
