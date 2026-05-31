const {
    SlashCommandBuilder,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    PermissionFlagsBits,
    OAuth2Scopes,
    MessageFlags
} = require("discord.js");

module.exports = {
    name: "invite",
    data: new SlashCommandBuilder()
        .setName("invite")
        .setDescription("Get a link to add Klein to your server"),

    async execute(interaction) {
        const link = interaction.client.generateInvite({
            scopes: [OAuth2Scopes.Bot, OAuth2Scopes.ApplicationsCommands],
            permissions: [
                PermissionFlagsBits.ViewChannel,
                PermissionFlagsBits.SendMessages,
                PermissionFlagsBits.EmbedLinks,
                PermissionFlagsBits.ReadMessageHistory,
                PermissionFlagsBits.ManageMessages,
                PermissionFlagsBits.ManageGuild
            ]
        });

        const embed = new EmbedBuilder()
            .setColor(0x5865f2)
            .setTitle("Add Klein to Your Server")
            .setDescription("Click the button below to invite Klein.\nAll slash commands will be available immediately after adding.")
            .addFields({
                name: "Permissions Requested",
                value: [
                    "View Channels",
                    "Send Messages",
                    "Embed Links",
                    "Read Message History",
                    "Manage Messages *(for /purge)*",
                    "Manage Server *(for AutoMod rules)*"
                ].join("\n")
            })
            .setThumbnail(interaction.client.user.displayAvatarURL({ size: 256 }))
            .setFooter({ text: "Klein" })
            .setTimestamp();

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setLabel("Add to Server")
                .setStyle(ButtonStyle.Link)
                .setURL(link)
        );

        await interaction.reply({ embeds: [embed], components: [row], flags: MessageFlags.Ephemeral });
    }
};
