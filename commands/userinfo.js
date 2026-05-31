const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");

module.exports = {
    name: "userinfo",
    data: new SlashCommandBuilder()
        .setName("userinfo")
        .setDescription("Show information about a user")
        .addUserOption(opt =>
            opt.setName("user")
                .setDescription("User to look up (defaults to you)")
                .setRequired(false)
        ),

    async execute(interaction) {
        await interaction.deferReply({ ephemeral: true });

        const target = interaction.options.getUser("user") ?? interaction.user;
        const member = await interaction.guild.members.fetch(target.id).catch(() => null);

        const accountCreated = Math.floor(target.createdTimestamp / 1000);
        const joinedAt = member ? Math.floor(member.joinedTimestamp / 1000) : null;

        const roles = member
            ? member.roles.cache
                .filter(r => r.id !== interaction.guild.id)
                .sort((a, b) => b.position - a.position)
                .map(r => `<@&${r.id}>`)
                .slice(0, 10)
                .join(" ") || "None"
            : "Not in server";

        const embed = new EmbedBuilder()
            .setColor(member?.displayColor || 0x5865f2)
            .setTitle(target.tag)
            .setThumbnail(target.displayAvatarURL({ size: 256 }))
            .addFields(
                { name: "User ID", value: `\`${target.id}\``, inline: true },
                { name: "Bot", value: target.bot ? "Yes" : "No", inline: true },
                { name: "Account Created", value: `<t:${accountCreated}:D> (<t:${accountCreated}:R>)`, inline: false },
                ...(joinedAt ? [{ name: "Joined Server", value: `<t:${joinedAt}:D> (<t:${joinedAt}:R>)`, inline: false }] : []),
                { name: `Roles (${member?.roles.cache.size - 1 || 0})`, value: roles, inline: false }
            )
            .setFooter({ text: "Klein" })
            .setTimestamp();

        await interaction.editReply({ embeds: [embed] });
    }
};
