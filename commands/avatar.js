const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");

module.exports = {
    name: "avatar",
    data: new SlashCommandBuilder()
        .setName("avatar")
        .setDescription("Get a user's avatar")
        .addUserOption(opt =>
            opt.setName("user")
                .setDescription("User to get avatar for (defaults to you)")
                .setRequired(false)
        ),

    async execute(interaction) {
        const target = interaction.options.getUser("user") ?? interaction.user;
        const member = await interaction.guild.members.fetch(target.id).catch(() => null);

        const globalUrl = target.displayAvatarURL({ size: 1024, extension: "png" });
        const serverUrl = member?.avatarURL({ size: 1024, extension: "png" });

        const embed = new EmbedBuilder()
            .setColor(0x5865f2)
            .setTitle(`${target.tag}'s Avatar`)
            .setImage(serverUrl ?? globalUrl)
            .setFooter({ text: "Klein" })
            .setTimestamp();

        if (serverUrl && serverUrl !== globalUrl) {
            embed.setDescription(`[Global avatar](${globalUrl}) · [Server avatar](${serverUrl})`);
        } else {
            embed.setDescription(`[Full size](${globalUrl})`);
        }

        await interaction.reply({ embeds: [embed], ephemeral: true });
    }
};
