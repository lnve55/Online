const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");

module.exports = {
    name: "serverinfo",
    data: new SlashCommandBuilder()
        .setName("serverinfo")
        .setDescription("Show information about this server"),

    async execute(interaction) {
        await interaction.deferReply({ ephemeral: true });
        const guild = interaction.guild;
        await guild.fetch();

        const owner = await guild.fetchOwner();
        const createdAt = Math.floor(guild.createdTimestamp / 1000);
        const channels = guild.channels.cache;
        const text = channels.filter(c => c.type === 0).size;
        const voice = channels.filter(c => c.type === 2).size;
        const roles = guild.roles.cache.size - 1;

        const verificationLevels = ["None", "Low", "Medium", "High", "Very High"];
        const boostTiers = ["No tier", "Tier 1", "Tier 2", "Tier 3"];

        const embed = new EmbedBuilder()
            .setColor(0x5865f2)
            .setTitle(guild.name)
            .setThumbnail(guild.iconURL({ size: 256 }))
            .addFields(
                { name: "Owner", value: `${owner.user.tag}`, inline: true },
                { name: "Created", value: `<t:${createdAt}:D>`, inline: true },
                { name: "Members", value: `${guild.memberCount}`, inline: true },
                { name: "Channels", value: `${text} text · ${voice} voice`, inline: true },
                { name: "Roles", value: `${roles}`, inline: true },
                { name: "Boost", value: `${boostTiers[guild.premiumTier]} (${guild.premiumSubscriptionCount} boosts)`, inline: true },
                { name: "Verification", value: verificationLevels[guild.verificationLevel] ?? "Unknown", inline: true },
                { name: "Server ID", value: `\`${guild.id}\``, inline: true }
            )
            .setFooter({ text: "Klein" })
            .setTimestamp();

        await interaction.editReply({ embeds: [embed] });
    }
};
