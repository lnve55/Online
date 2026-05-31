const { SlashCommandBuilder, EmbedBuilder, MessageFlags } = require("discord.js");
const { isValidTimezone, setTimezone, getTimezone, clearTimezone, formatInTimezone, suggestTimezones } = require("../utils/timezones");

module.exports = {
    name: "timezone",
    data: new SlashCommandBuilder()
        .setName("timezone")
        .setDescription("Set your timezone for reminders")
        .addSubcommand(sub =>
            sub.setName("set")
                .setDescription("Set your timezone (e.g. America/New_York)")
                .addStringOption(opt =>
                    opt.setName("zone")
                        .setDescription("Your timezone (start typing to search)")
                        .setRequired(true)
                        .setAutocomplete(true)
                )
        )
        .addSubcommand(sub =>
            sub.setName("view")
                .setDescription("See your current timezone setting")
        )
        .addSubcommand(sub =>
            sub.setName("clear")
                .setDescription("Reset your timezone back to UTC")
        ),

    async execute(interaction) {
        const sub = interaction.options.getSubcommand();

        if (sub === "set") {
            const zone = interaction.options.getString("zone");

            if (!isValidTimezone(zone)) {
                await interaction.reply({
                    embeds: [
                        new EmbedBuilder()
                            .setColor(0xed4245)
                            .setDescription(`**${zone}** is not a valid timezone.\nUse IANA format like \`America/New_York\` or \`Europe/London\`. Start typing to see suggestions.`)
                            .setFooter({ text: "Klein" })
                    ],
                    flags: MessageFlags.Ephemeral
                });
                return;
            }

            setTimezone(interaction.user.id, zone);
            const now = formatInTimezone(Date.now(), zone);

            await interaction.reply({
                embeds: [
                    new EmbedBuilder()
                        .setColor(0x57f287)
                        .setTitle("Timezone Updated")
                        .setDescription(`Your timezone is now set to **${zone}**.\nCurrent time there: **${now}**`)
                        .setFooter({ text: "Klein" })
                        .setTimestamp()
                ],
                flags: MessageFlags.Ephemeral
            });
        }

        else if (sub === "view") {
            const tz = getTimezone(interaction.user.id);
            const now = formatInTimezone(Date.now(), tz);

            await interaction.reply({
                embeds: [
                    new EmbedBuilder()
                        .setColor(0x5865f2)
                        .setTitle("Your Timezone")
                        .addFields(
                            { name: "Zone", value: `\`${tz}\``, inline: true },
                            { name: "Current Time", value: now, inline: true }
                        )
                        .setFooter({ text: "Klein" })
                        .setTimestamp()
                ],
                flags: MessageFlags.Ephemeral
            });
        }

        else if (sub === "clear") {
            clearTimezone(interaction.user.id);
            await interaction.reply({
                embeds: [
                    new EmbedBuilder()
                        .setColor(0x57f287)
                        .setDescription("Timezone reset to **UTC**.")
                        .setFooter({ text: "Klein" })
                ],
                flags: MessageFlags.Ephemeral
            });
        }
    },

    async handleAutocomplete(interaction) {
        const query = interaction.options.getFocused();
        const suggestions = suggestTimezones(query);
        await interaction.respond(
            suggestions.map(tz => ({ name: tz, value: tz }))
        );
    }
};
