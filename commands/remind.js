const {
    SlashCommandBuilder,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    StringSelectMenuBuilder,
    ModalBuilder,
    TextInputBuilder,
    TextInputStyle,
    MessageFlags
} = require("discord.js");
const { addTimer, addInterval, removeTimer, countReminders, getReminders, clearReminders, clearSingleById, MAX_REMINDERS } = require("../utils/reminders");
const { parseTime, formatTime } = require("../utils/parseTime");
const { getTimezone, formatInTimezone } = require("../utils/timezones");
const { randomUUID } = require("crypto");

function slotBar(total, max) {
    return "`" + "█".repeat(total) + "░".repeat(max - total) + "`";
}

function buildPanel(userId, notice = null) {
    const { timers, intervals } = getReminders(userId);
    const total = timers.length + intervals.length;
    const remaining = MAX_REMINDERS - total;

    let desc = `${slotBar(total, MAX_REMINDERS)}  **${total} / ${MAX_REMINDERS}**\n`;

    if (notice) {
        desc += `\n${notice}\n`;
    } else if (total === 0) {
        desc += "\nNo reminders set. Use the buttons below to create one.";
    } else if (remaining === 0) {
        desc += "\nAll slots are full. Clear one to add more.";
    } else {
        desc += `\n${remaining} slot${remaining !== 1 ? "s" : ""} remaining`;
    }

    const embed = new EmbedBuilder()
        .setColor(0x5865f2)
        .setTitle("Reminders")
        .setDescription(desc)
        .setTimestamp()
        .setFooter({ text: "Klein" });

    if (timers.length > 0) {
        embed.addFields({
            name: "One-Time",
            value: timers.map((t, i) => {
                const ts = Math.floor(t.fireAt / 1000);
                return `\`${i + 1}\`  **${t.message}**\n　╰ fires <t:${ts}:R>`;
            }).join("\n\n")
        });
    }

    if (intervals.length > 0) {
        embed.addFields({
            name: "Repeating",
            value: intervals.map((iv, i) => {
                const label = formatTime(String(iv.intervalMs / 1000) + "s");
                return `\`${timers.length + i + 1}\`  **${iv.message}**\n　╰ every **${label}**`;
            }).join("\n\n")
        });
    }

    const mainRow = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId("remind_once")
            .setLabel("Once")
            .setStyle(ButtonStyle.Primary)
            .setDisabled(total >= MAX_REMINDERS),
        new ButtonBuilder()
            .setCustomId("remind_permanent")
            .setLabel("Permanent")
            .setStyle(ButtonStyle.Primary)
            .setDisabled(total >= MAX_REMINDERS),
        new ButtonBuilder()
            .setCustomId("remind_list")
            .setLabel("Refresh")
            .setStyle(ButtonStyle.Secondary),
        new ButtonBuilder()
            .setCustomId("remind_clearall")
            .setLabel("Clear All")
            .setStyle(ButtonStyle.Danger)
            .setDisabled(total === 0)
    );

    const components = [mainRow];

    if (total > 0) {
        const options = [
            ...timers.map((t, i) => ({
                label: `${i + 1}. ${t.message.slice(0, 90)}`,
                description: "One-time reminder",
                value: `timer_${t.id}`
            })),
            ...intervals.map((iv, i) => ({
                label: `${timers.length + i + 1}. ${iv.message.slice(0, 90)}`,
                description: `Repeating — every ${formatTime(String(iv.intervalMs / 1000) + "s")}`,
                value: `interval_${iv.id}`
            }))
        ];

        const cancelRow = new ActionRowBuilder().addComponents(
            new StringSelectMenuBuilder()
                .setCustomId("remind_cancel_select")
                .setPlaceholder("Cancel a reminder...")
                .addOptions(options)
        );
        components.push(cancelRow);
    }

    return { embeds: [embed], components, flags: MessageFlags.Ephemeral };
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
                    .setLabel(`Clear all ${total}`)
                    .setStyle(ButtonStyle.Danger),
                new ButtonBuilder()
                    .setCustomId("remind_clearall_cancel")
                    .setLabel("Cancel")
                    .setStyle(ButtonStyle.Secondary)
            );
            await interaction.update({
                embeds: [
                    new EmbedBuilder()
                        .setColor(0xed4245)
                        .setTitle("Clear All Reminders")
                        .setDescription(`This will permanently cancel all **${total}** active reminder${total !== 1 ? "s" : ""}. Are you sure?`)
                        .setFooter({ text: "Klein" })
                ],
                components: [confirmRow]
            });
            return;
        }

        if (id === "remind_clearall_yes") {
            clearReminders(interaction.user.id);
            await interaction.update(buildPanel(interaction.user.id, "All reminders cleared."));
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
                .setTitle(type === "once" ? "One-Time Reminder" : "Permanent Reminder");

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

    async handleSelect(interaction) {
        const value = interaction.values[0];
        const underscoreIdx = value.indexOf("_");
        const kind = value.slice(0, underscoreIdx);
        const id = value.slice(underscoreIdx + 1);

        const removed = clearSingleById(interaction.user.id, kind, id);
        const notice = removed
            ? `Cancelled: **${removed.message}**`
            : "That reminder wasn't found — it may have already fired.";

        await interaction.update(buildPanel(interaction.user.id, notice));
    },

    async handleModal(interaction) {
        // Acknowledge FIRST — if another bot instance already claimed this interaction,
        // this throws immediately and we exit before setting any timer (prevents double DMs).
        await interaction.deferReply({ flags: MessageFlags.Ephemeral });

        const type = interaction.customId.replace("remind_modal_", "");
        const timeStr = interaction.fields.getTextInputValue("modal_time");
        const message = interaction.fields.getTextInputValue("modal_message");
        const ms = parseTime(timeStr);

        if (!ms) {
            await interaction.editReply({ content: "Invalid time format. Use `10s`, `5m`, `2h`, or `1d`." });
            return;
        }

        if (countReminders(interaction.user.id) >= MAX_REMINDERS) {
            await interaction.editReply({ content: `You've reached the **${MAX_REMINDERS} reminder** limit. Clear some first.` });
            return;
        }

        const uid = randomUUID();
        const label = formatTime(timeStr);
        const userId = interaction.user.id;
        const channelId = interaction.channelId;

        async function sendReminder(client, isOnce) {
            const tz = getTimezone(userId);
            const timeStr = formatInTimezone(Date.now(), tz);
            const embed = new EmbedBuilder()
                .setColor(0x5865f2)
                .setTitle("Reminder")
                .setDescription(`**${message}**`)
                .addFields(
                    { name: "Type", value: isOnce ? "One-time" : `Repeating — every ${label}`, inline: true },
                    { name: "Time", value: `${timeStr} (${tz})`, inline: true }
                )
                .setTimestamp()
                .setFooter({ text: "Klein" });

            try {
                const user = await client.users.fetch(userId);
                await user.send({ embeds: [embed] });
            } catch {
                try {
                    const channel = await client.channels.fetch(channelId).catch(() => null);
                    if (channel) await channel.send({ content: `<@${userId}>`, embeds: [embed] });
                } catch {}
            }
        }

        if (type === "once") {
            const fireAt = Date.now() + ms;
            const timerId = setTimeout(async () => {
                await sendReminder(interaction.client, true);
                removeTimer(userId, uid);
            }, ms);
            addTimer(userId, { id: uid, message, fireAt, timerId });
            await interaction.editReply(buildPanel(userId, `Reminder set — I'll DM you in **${label}**.`));
        } else {
            const intervalId = setInterval(async () => {
                await sendReminder(interaction.client, false);
            }, ms);
            addInterval(userId, { id: uid, message, intervalMs: ms, startedAt: Date.now(), intervalId });
            await interaction.editReply(buildPanel(userId, `Repeating reminder set — every **${label}**, I'll DM you.`));
        }
    }
};
