const {
    SlashCommandBuilder,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    ModalBuilder,
    TextInputBuilder,
    TextInputStyle,
    Colors
} = require("discord.js");
const { addTimer, addInterval, removeTimer, countReminders, getReminders, clearReminders, MAX_REMINDERS } = require("../utils/reminders");
const { parseTime, formatTime } = require("../utils/parseTime");
const { randomUUID } = require("crypto");

function buildSlotBar(total, max) {
    const filled = "█".repeat(total);
    const empty = "░".repeat(max - total);
    return `\`${filled}${empty}\``;
}

function buildPanel(userId) {
    const { timers, intervals } = getReminders(userId);
    const total = timers.length + intervals.length;
    const remaining = MAX_REMINDERS - total;

    const slotBar = buildSlotBar(total, MAX_REMINDERS);

    let desc = `${slotBar}  **${total} / ${MAX_REMINDERS}** slots used\n`;
    if (total === 0) {
        desc += "\n**No reminders set.**\nHit **Once** for a one-time ping or **Permanent** for a recurring one.";
    } else if (remaining === 0) {
        desc += "\n⚠️ All slots full — clear one to add more.";
    } else {
        desc += `\n${remaining} slot${remaining !== 1 ? "s" : ""} remaining`;
    }

    const embed = new EmbedBuilder()
        .setColor(0x5865f2)
        .setTitle("⏰  Reminder Panel")
        .setDescription(desc)
        .setTimestamp()
        .setFooter({ text: "Klein" });

    if (timers.length > 0) {
        embed.addFields({
            name: "─────  ⏰  One-Time  ─────",
            value: timers.map((t, i) => {
                const ts = Math.floor(t.fireAt / 1000);
                return `\`${i + 1}\`  **${t.message}**\n　　 ╰ fires <t:${ts}:R>  *(at <t:${ts}:t>)*`;
            }).join("\n\n")
        });
    }

    if (intervals.length > 0) {
        embed.addFields({
            name: "─────  🔁  Repeating  ─────",
            value: intervals.map((iv, i) => {
                const label = formatTime(String(iv.intervalMs / 1000) + "s");
                return `\`${timers.length + i + 1}\`  **${iv.message}**\n　　 ╰ every **${label}**`;
            }).join("\n\n")
        });
    }

    const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId("remind_once")
            .setLabel("Once")
            .setEmoji("⏰")
            .setStyle(ButtonStyle.Primary)
            .setDisabled(total >= MAX_REMINDERS),
        new ButtonBuilder()
            .setCustomId("remind_permanent")
            .setLabel("Permanent")
            .setEmoji("🔁")
            .setStyle(ButtonStyle.Primary)
            .setDisabled(total >= MAX_REMINDERS),
        new ButtonBuilder()
            .setCustomId("remind_list")
            .setLabel("Refresh")
            .setEmoji("🔄")
            .setStyle(ButtonStyle.Secondary),
        new ButtonBuilder()
            .setCustomId("remind_clearall")
            .setLabel("Clear All")
            .setEmoji("🗑️")
            .setStyle(ButtonStyle.Danger)
            .setDisabled(total === 0)
    );

    return { embeds: [embed], components: [row], ephemeral: true };
}

module.exports = {
    name: "remind",
    data: new SlashCommandBuilder()
        .setName("remind")
        .setDescription("Open the reminder panel"),

    async execute(interaction) {
        await interaction.reply(buildPanel(interaction.user.id));
    },

    async handleButton(interaction) {
        const id = interaction.customId;

        if (id === "remind_list") {
            await interaction.update(buildPanel(interaction.user.id));
            return;
        }

        if (id === "remind_clearall") {
            const { timers, intervals } = getReminders(interaction.user.id);
            const total = timers.length + intervals.length;
            const confirmRow = new ActionRowBuilder().addComponents(
                new ButtonBuilder()
                    .setCustomId("remind_clearall_yes")
                    .setLabel(`✅ Yes, clear all ${total}`)
                    .setStyle(ButtonStyle.Danger),
                new ButtonBuilder()
                    .setCustomId("remind_clearall_cancel")
                    .setLabel("❌ Cancel")
                    .setStyle(ButtonStyle.Secondary)
            );
            await interaction.update({
                embeds: [
                    new EmbedBuilder()
                        .setTitle("🗑 Clear All Reminders?")
                        .setDescription(`This will permanently cancel all **${total}** of your active reminder(s). Are you sure?`)
                        .setColor(0xed4245)
                ],
                components: [confirmRow]
            });
            return;
        }

        if (id === "remind_clearall_yes") {
            clearReminders(interaction.user.id);
            await interaction.update(buildPanel(interaction.user.id));
            return;
        }

        if (id === "remind_clearall_cancel") {
            await interaction.update(buildPanel(interaction.user.id));
            return;
        }

        if (id === "remind_once" || id === "remind_permanent") {
            const type = id === "remind_once" ? "once" : "permanent";
            const modal = new ModalBuilder()
                .setCustomId(`remind_modal_${type}`)
                .setTitle(type === "once" ? "⏰ One-Time Reminder" : "🔁 Permanent Reminder");

            modal.addComponents(
                new ActionRowBuilder().addComponents(
                    new TextInputBuilder()
                        .setCustomId("modal_time")
                        .setLabel("Duration (e.g. 10s, 5m, 2h, 1d)")
                        .setStyle(TextInputStyle.Short)
                        .setPlaceholder("5m")
                        .setRequired(true)
                ),
                new ActionRowBuilder().addComponents(
                    new TextInputBuilder()
                        .setCustomId("modal_message")
                        .setLabel("What to remind you about")
                        .setStyle(TextInputStyle.Short)
                        .setPlaceholder("Take a break")
                        .setRequired(true)
                )
            );

            await interaction.showModal(modal);
        }
    },

    async handleModal(interaction) {
        const type = interaction.customId.replace("remind_modal_", "");
        const timeStr = interaction.fields.getTextInputValue("modal_time");
        const message = interaction.fields.getTextInputValue("modal_message");
        const ms = parseTime(timeStr);

        if (!ms) {
            return interaction.reply({ content: "Invalid time format. Use `10s`, `5m`, `2h`, or `1d`.", ephemeral: true });
        }

        if (countReminders(interaction.user.id) >= MAX_REMINDERS) {
            return interaction.reply({ content: `You've hit the **${MAX_REMINDERS} reminder** limit. Clear some first.`, ephemeral: true });
        }

        const uid = randomUUID();
        const label = formatTime(timeStr);

        if (type === "once") {
            const fireAt = Date.now() + ms;
            const userId = interaction.user.id;
            const channelId = interaction.channelId;
            const timerId = setTimeout(async () => {
                const embed = new EmbedBuilder()
                    .setColor(0x5865f2)
                    .setTitle("⏰ Reminder")
                    .setDescription(`> ${message}`)
                    .setFooter({ text: "Klein • One-time reminder" })
                    .setTimestamp();
                try {
                    const user = await interaction.client.users.fetch(userId);
                    await user.send({ embeds: [embed] });
                } catch {
                    try {
                        const channel = await interaction.client.channels.fetch(channelId).catch(() => null);
                        if (channel) await channel.send({ content: `<@${userId}>`, embeds: [embed] });
                    } catch {}
                }
                removeTimer(userId, uid);
            }, ms);
            addTimer(interaction.user.id, { id: uid, message, fireAt, timerId });
            await interaction.reply({
                embeds: [
                    new EmbedBuilder()
                        .setColor(0x57f287)
                        .setDescription(`✅ Reminder set for **${label}** — I'll DM you when it's time.`)
                ],
                ephemeral: true
            });
        } else {
            const userId = interaction.user.id;
            const channelId = interaction.channelId;
            const intervalId = setInterval(async () => {
                const embed = new EmbedBuilder()
                    .setColor(0xfee75c)
                    .setTitle("🔔 Reminder")
                    .setDescription(`> ${message}`)
                    .setFooter({ text: "Klein • Repeating reminder" })
                    .setTimestamp();
                try {
                    const user = await interaction.client.users.fetch(userId);
                    await user.send({ embeds: [embed] });
                } catch {
                    try {
                        const channel = await interaction.client.channels.fetch(channelId).catch(() => null);
                        if (channel) await channel.send({ content: `<@${userId}>`, embeds: [embed] });
                    } catch {}
                }
            }, ms);
            addInterval(interaction.user.id, { id: uid, message, intervalMs: ms, startedAt: Date.now(), intervalId });
            await interaction.reply({
                embeds: [
                    new EmbedBuilder()
                        .setColor(0x57f287)
                        .setDescription(`✅ Repeating reminder set every **${label}** — I'll DM you each time.`)
                ],
                ephemeral: true
            });
        }
    }
};
