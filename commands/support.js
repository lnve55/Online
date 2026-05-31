const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, MessageFlags } = require("discord.js");

const SUPPORT_URL = "https://discord.gg/Vw6KzFrfva";

module.exports = {
    name: "support",
    SUPPORT_URL,
    data: new SlashCommandBuilder()
        .setName("support")
        .setDescription("Get a link to Klein's support server"),

    async execute(interaction) {
        const embed = new EmbedBuilder()
            .setColor(0x5865f2)
            .setTitle("Klein Support Server")
            .setDescription("Need help, found a bug, or have a suggestion? Join the support server.")
            .setThumbnail(interaction.client.user.displayAvatarURL({ size: 256 }))
            .setFooter({ text: "Klein" })
            .setTimestamp();

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setLabel("Join Support Server")
                .setStyle(ButtonStyle.Link)
                .setURL(SUPPORT_URL)
        );

        await interaction.reply({ embeds: [embed], components: [row], flags: MessageFlags.Ephemeral });
    }
};
