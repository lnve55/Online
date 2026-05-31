const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");

module.exports = {
    name: "ping",
    data: new SlashCommandBuilder()
        .setName("ping")
        .setDescription("Check the bot's latency"),

    async execute(interaction) {
        const ws = interaction.client.ws.ping;
        const before = Date.now();
        await interaction.deferReply({ ephemeral: true });
        const rest = Date.now() - before;

        const bar = (ms) => {
            if (ms < 100) return "Excellent";
            if (ms < 200) return "Good";
            if (ms < 400) return "Fair";
            return "Poor";
        };

        const embed = new EmbedBuilder()
            .setColor(ws < 200 ? 0x57f287 : ws < 400 ? 0xfee75c : 0xed4245)
            .setTitle("Latency")
            .addFields(
                { name: "Websocket", value: `${ws}ms — ${bar(ws)}`, inline: true },
                { name: "API Round-trip", value: `${rest}ms — ${bar(rest)}`, inline: true }
            )
            .setTimestamp()
            .setFooter({ text: "Klein" });

        await interaction.editReply({ embeds: [embed] });
    }
};
