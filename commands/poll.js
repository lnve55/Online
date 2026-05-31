const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");

const polls = new Map();

function buildPollEmbed(question, votes, authorTag, ended = false) {
    const yes = votes.yes.size;
    const no = votes.no.size;
    const total = yes + no;

    const bar = (count) => {
        if (total === 0) return "`░░░░░░░░░░`  0%";
        const pct = Math.round((count / total) * 100);
        const filled = Math.round((count / total) * 10);
        return `\`${"█".repeat(filled)}${"░".repeat(10 - filled)}\`  ${pct}%`;
    };

    return new EmbedBuilder()
        .setColor(ended ? 0x747f8d : 0x5865f2)
        .setTitle(ended ? `Poll ended — ${question}` : question)
        .addFields(
            { name: `Yes  (${yes})`, value: bar(yes), inline: false },
            { name: `No  (${no})`, value: bar(no), inline: false }
        )
        .setFooter({ text: `${total} vote${total !== 1 ? "s" : ""} · Poll by ${authorTag} · Klein` })
        .setTimestamp();
}

function buildPollRow(pollId, ended = false) {
    return new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId(`poll_yes_${pollId}`)
            .setLabel("Yes")
            .setStyle(ButtonStyle.Success)
            .setDisabled(ended),
        new ButtonBuilder()
            .setCustomId(`poll_no_${pollId}`)
            .setLabel("No")
            .setStyle(ButtonStyle.Danger)
            .setDisabled(ended),
        new ButtonBuilder()
            .setCustomId(`poll_end_${pollId}`)
            .setLabel("End Poll")
            .setStyle(ButtonStyle.Secondary)
            .setDisabled(ended)
    );
}

module.exports = {
    name: "poll",
    data: new SlashCommandBuilder()
        .setName("poll")
        .setDescription("Create a yes/no poll")
        .addStringOption(opt =>
            opt.setName("question")
                .setDescription("The question to ask")
                .setRequired(true)
        ),

    async execute(interaction) {
        const question = interaction.options.getString("question");
        const pollId = `${interaction.id}`;

        const votes = { yes: new Set(), no: new Set() };
        polls.set(pollId, { question, votes, authorId: interaction.user.id, authorTag: interaction.user.tag });

        const embed = buildPollEmbed(question, votes, interaction.user.tag);
        const row = buildPollRow(pollId);

        await interaction.reply({ embeds: [embed], components: [row] });
    },

    async handleButton(interaction) {
        const id = interaction.customId;
        const parts = id.split("_");
        const action = parts[1];
        const pollId = parts.slice(2).join("_");

        const poll = polls.get(pollId);
        if (!poll) {
            await interaction.reply({ content: "This poll has expired (bot was restarted).", ephemeral: true });
            return;
        }

        if (action === "end") {
            if (interaction.user.id !== poll.authorId) {
                await interaction.reply({ content: "Only the poll creator can end it.", ephemeral: true });
                return;
            }
            polls.delete(pollId);
            const embed = buildPollEmbed(poll.question, poll.votes, poll.authorTag, true);
            const row = buildPollRow(pollId, true);
            await interaction.update({ embeds: [embed], components: [row] });
            return;
        }

        const { votes } = poll;
        const userId = interaction.user.id;

        if (action === "yes") {
            if (votes.yes.has(userId)) {
                votes.yes.delete(userId);
                await interaction.reply({ content: "Removed your Yes vote.", ephemeral: true });
            } else {
                votes.yes.add(userId);
                votes.no.delete(userId);
                await interaction.reply({ content: "Voted Yes.", ephemeral: true });
            }
        } else if (action === "no") {
            if (votes.no.has(userId)) {
                votes.no.delete(userId);
                await interaction.reply({ content: "Removed your No vote.", ephemeral: true });
            } else {
                votes.no.add(userId);
                votes.yes.delete(userId);
                await interaction.reply({ content: "Voted No.", ephemeral: true });
            }
        }

        const embed = buildPollEmbed(poll.question, votes, poll.authorTag);
        const row = buildPollRow(pollId);
        await interaction.message.edit({ embeds: [embed], components: [row] });
    },

    polls
};
