const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");

module.exports = {
    name: "coinflip",
    data: new SlashCommandBuilder()
        .setName("coinflip")
        .setDescription("Flip a coin"),

    async execute(interaction) {
        const result = Math.random() < 0.5 ? "Heads" : "Tails";

        const embed = new EmbedBuilder()
            .setColor(result === "Heads" ? 0xfee75c : 0x5865f2)
            .setTitle("Coin Flip")
            .setDescription(`**${result}**`)
            .setFooter({ text: `Flipped by ${interaction.user.tag} · Klein` })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};
