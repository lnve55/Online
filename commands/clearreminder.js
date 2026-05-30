const { SlashCommandBuilder } = require("discord.js");
const { clearReminders } = require("../utils/reminders");

module.exports = {
    name: "clearreminder",
    data: new SlashCommandBuilder()
        .setName("clearreminder")
        .setDescription("Clear all your active reminders"),

    async execute(interaction) {
        const count = clearReminders(interaction.user.id);

        if (count === 0) {
            return interaction.reply({
                content: "You have no active reminders to clear.",
                ephemeral: true
            });
        }

        await interaction.reply(
            `✅ <@${interaction.user.id}> All **${count}** of your reminder(s) have been cleared.`
        );
    }
};
