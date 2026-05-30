const {
    SlashCommandBuilder,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    ModalBuilder,
    TextInputBuilder,
    TextInputStyle
} = require("discord.js");
const { addTimer, addInterval, removeTimer, countReminders, getReminders, clearReminders, MAX_REMINDERS } = require("../utils/reminders");
const { parseTime, formatTime } = require("../utils/parseTime");
const { randomUUID } = require("crypto");

function buildPanel(userId) {
    const { timers, intervals } = getReminders(userId);
    const total = timers.length + intervals.length;

    const embed = new EmbedBuilder()
        .setTitle("⏰ Reminder Panel")
        .setColor(0x5865f2)
        .setDescription(`You have **${total}/${MAX_REMINDERS}** active reminder(s).`)
        .setFooter({ text: "Use the buttons below to manage your reminders" })
        .setTimestamp();

    if (timers.length > 0) {
        embed.addFields({
            name: "One-Time",
            value: timers.map((t, i) => {
                const remaining = Math.max(0, t.fireAt - Date.now());
                return `**${i + 1}.** ${t.message} — <t:${Math.floor(t.fireAt / 1000)}:R>`;
            }).join("\n")
        });
    }

    if (intervals.length > 0) {
        embed.addFields({
            name: "Permanent",
            value: intervals.map((iv, i) => {
                return `**${timers.length + i + 1}.** ${iv.message} — every ${formatTime(iv.intervalMs + "ms")}`;
            }).join("\n")
        });
    }

    const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId("interface_once")
            .setLabel("⏰ Once")
            .setStyle(ButtonStyle.Primary)
            .setDisabled(total >= MAX_REMINDERS),
        new ButtonBuilder()
            .setCustomId("interface_permanent")
            .setLabel("🔁 Permanent")
            .setStyle(ButtonStyle.Primary)
            .setDisabled(total >= MAX_REMINDERS),
        new ButtonBuilder()
            .setCustomId("interface_list")
            .setLabel("📋 List")
            .setStyle(ButtonStyle.Secondary),
        new ButtonBuilder()
            .setCustomId("interface_clearall")
            .setLabel("🗑 Clear All")
            .setStyle(ButtonStyle.Danger)
            .setDisabled(total === 0)
    );

    return { embeds: [embed], components: [row], ephemeral: true };
}

module.exports = {
    name: "interface",
    data: new SlashCommandBuilder()
        .setName("interface")
        .setDescription("Open the interactive reminder panel"),

    async execute(interaction) {
        await interaction.reply(buildPanel(interaction.user.id));
    },

    async handleButton(interaction) {
        const id = interaction.customId;

        if (id === "interface_list") {
            await interaction.update(buildPanel(interaction.user.id));
            return;
        }

        if (id === "interface_clearall") {
            clearReminders(interaction.user.id);
            await interaction.update(buildPanel(interaction.user.id));
            return;
        }

        if (id === "interface_once" || id === "interface_permanent") {
            const type = id === "interface_once" ? "once" : "permanent";
            const modal = new ModalBuilder()
                .setCustomId(`interface_modal_${type}`)
                .setTitle(type === "once" ? "⏰ Set a One-Time Reminder" : "🔁 Set a Permanent Reminder");

            const timeInput = new TextInputBuilder()
                .setCustomId("modal_time")
                .setLabel("Duration (e.g. 10s, 5m, 2h, 1d)")
                .setStyle(TextInputStyle.Short)
                .setPlaceholder("5m")
                .setRequired(true);

            const msgInput = new TextInputBuilder()
                .setCustomId("modal_message")
                .setLabel("What to remind you about")
                .setStyle(TextInputStyle.Short)
                .setPlaceholder("Take a break")
                .setRequired(true);

            modal.addComponents(
                new ActionRowBuilder().addComponents(timeInput),
                new ActionRowBuilder().addComponents(msgInput)
            );

            await interaction.showModal(modal);
            return;
        }
    },

    async handleModal(interaction) {
        const type = interaction.customId.replace("interface_modal_", "");
        const timeStr = interaction.fields.getTextInputValue("modal_time");
        const message = interaction.fields.getTextInputValue("modal_message");
        const ms = parseTime(timeStr);

        if (!ms) {
            await interaction.reply({ content: "Invalid time format. Use `10s`, `5m`, `2h`, or `1d`.", ephemeral: true });
            return;
        }

        if (countReminders(interaction.user.id) >= MAX_REMINDERS) {
            await interaction.reply({ content: `You've hit the **${MAX_REMINDERS} reminder** limit. Clear some first.`, ephemeral: true });
            return;
        }

        const uid = randomUUID();
        const label = formatTime(timeStr);

        if (type === "once") {
            const fireAt = Date.now() + ms;
            const timerId = setTimeout(async () => {
                try {
                    const channel = interaction.channel ?? await interaction.client.channels.fetch(interaction.channelId).catch(() => null);
                    if (channel) await channel.send(`⏰ <@${interaction.user.id}> Reminder: **${message}**`);
                } catch {}
                removeTimer(interaction.user.id, uid);
            }, ms);
            addTimer(interaction.user.id, { id: uid, message, fireAt, timerId });
            await interaction.reply({ content: `Got it! I'll remind you in **${label}**.`, ephemeral: true });
        } else {
            const intervalId = setInterval(async () => {
                try {
                    const channel = interaction.channel ?? await interaction.client.channels.fetch(interaction.channelId).catch(() => null);
                    if (channel) await channel.send(`🔔 <@${interaction.user.id}> Reminder: **${message}**`);
                } catch {}
            }, ms);
            addInterval(interaction.user.id, { id: uid, message, intervalMs: ms, startedAt: Date.now(), intervalId });
            await interaction.reply({ content: `🔁 Permanent reminder set! Every **${label}**.`, ephemeral: true });
        }
    }
};
