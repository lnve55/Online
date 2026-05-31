const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require("discord.js");

module.exports = {
    name: "purge",
    data: new SlashCommandBuilder()
        .setName("purge")
        .setDescription("Delete multiple messages at once (requires Manage Messages)")
        .addIntegerOption(opt =>
            opt.setName("amount")
                .setDescription("Number of messages to delete (1–100)")
                .setMinValue(1)
                .setMaxValue(100)
                .setRequired(true)
        )
        .addUserOption(opt =>
            opt.setName("user")
                .setDescription("Only delete messages from this user (optional)")
                .setRequired(false)
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

    async execute(interaction) {
        await interaction.deferReply({ ephemeral: true });

        const amount = interaction.options.getInteger("amount");
        const targetUser = interaction.options.getUser("user");
        const channel = interaction.channel;

        let messages = await channel.messages.fetch({ limit: 100 });

        if (targetUser) {
            messages = messages.filter(m => m.author.id === targetUser.id);
        }

        const twoWeeksAgo = Date.now() - 14 * 24 * 60 * 60 * 1000;
        const deletable = messages
            .filter(m => m.createdTimestamp > twoWeeksAgo)
            .first(amount);

        if (deletable.length === 0) {
            return interaction.editReply({ content: "No messages found to delete. Messages older than 14 days cannot be bulk-deleted." });
        }

        const deleted = await channel.bulkDelete(deletable, true).catch(err => {
            console.error("[purge]", err);
            return null;
        });

        if (!deleted) {
            return interaction.editReply({ content: "Failed to delete messages. Make sure I have the Manage Messages permission." });
        }

        const embed = new EmbedBuilder()
            .setColor(0x57f287)
            .setDescription(`Deleted **${deleted.size}** message${deleted.size !== 1 ? "s" : ""}${targetUser ? ` from **${targetUser.tag}**` : ""}.`)
            .setFooter({ text: "Klein" })
            .setTimestamp();

        await interaction.editReply({ embeds: [embed] });
    }
};
