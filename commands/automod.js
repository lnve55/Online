const {
    SlashCommandBuilder,
    PermissionFlagsBits,
    EmbedBuilder,
    AutoModerationRuleKeywordPresetType,
    AutoModerationActionType,
    AutoModerationRuleTriggerType
} = require("discord.js");

module.exports = {
    name: "modtools",
    data: new SlashCommandBuilder()
        .setName("modtools")
        .setDescription("Manage AutoMod rules for this server")
        .addSubcommand(sub => sub
            .setName("block-words")
            .setDescription("Create a rule that blocks specific keywords")
            .addStringOption(opt => opt
                .setName("words")
                .setDescription("Comma-separated words to block (e.g. spam, badword)")
                .setRequired(true))
            .addStringOption(opt => opt
                .setName("rule-name")
                .setDescription("Name for this rule (default: Blocked Keywords)")
                .setRequired(false)))
        .addSubcommand(sub => sub
            .setName("block-spam")
            .setDescription("Create a rule that blocks spam and mass mentions")
            .addIntegerOption(opt => opt
                .setName("mention-limit")
                .setDescription("Max mentions allowed per message (default: 5)")
                .setMinValue(1)
                .setMaxValue(50)
                .setRequired(false)))
        .addSubcommand(sub => sub
            .setName("list")
            .setDescription("List all AutoMod rules in this server"))
        .addSubcommand(sub => sub
            .setName("remove")
            .setDescription("Remove an AutoMod rule by ID")
            .addStringOption(opt => opt
                .setName("rule-id")
                .setDescription("The rule ID (from /automod list)")
                .setRequired(true))),

    async execute(interaction) {
        if (interaction.guild.ownerId !== interaction.user.id) {
            return interaction.reply({ content: "Only the server owner can use this command.", ephemeral: true });
        }

        const sub = interaction.options.getSubcommand();

        if (sub === "block-words") {
            const words = interaction.options.getString("words")
                .split(",")
                .map(w => w.trim())
                .filter(w => w.length > 0);

            const ruleName = interaction.options.getString("rule-name") || "Blocked Keywords";

            if (words.length === 0) {
                return interaction.reply({ content: "Please provide at least one word to block.", ephemeral: true });
            }

            await interaction.deferReply({ ephemeral: true });

            try {
                const rule = await interaction.guild.autoModerationRules.create({
                    name: ruleName,
                    enabled: true,
                    eventType: 1,
                    triggerType: AutoModerationRuleTriggerType.Keyword,
                    triggerMetadata: { keywordFilter: words },
                    actions: [{ type: AutoModerationActionType.BlockMessage }]
                });

                const embed = new EmbedBuilder()
                    .setTitle("✅ AutoMod Rule Created")
                    .setColor(0x57f287)
                    .addFields(
                        { name: "Rule Name", value: rule.name, inline: true },
                        { name: "Rule ID", value: rule.id, inline: true },
                        { name: "Blocked Words", value: words.map(w => `\`${w}\``).join(", ") }
                    )
                    .setFooter({ text: "Use /automod remove to delete this rule" });

                await interaction.editReply({ embeds: [embed] });
            } catch (err) {
                console.error(err);
                await interaction.editReply({ content: `Failed to create rule: ${err.message}` });
            }
        }

        else if (sub === "block-spam") {
            const mentionLimit = interaction.options.getInteger("mention-limit") ?? 5;

            await interaction.deferReply({ ephemeral: true });

            try {
                const rule = await interaction.guild.autoModerationRules.create({
                    name: "Spam & Mass Mention Protection",
                    enabled: true,
                    eventType: 1,
                    triggerType: AutoModerationRuleTriggerType.MentionSpam,
                    triggerMetadata: { mentionTotalLimit: mentionLimit },
                    actions: [{ type: AutoModerationActionType.BlockMessage }]
                });

                const embed = new EmbedBuilder()
                    .setTitle("✅ Spam Protection Enabled")
                    .setColor(0x57f287)
                    .addFields(
                        { name: "Rule ID", value: rule.id, inline: true },
                        { name: "Mention Limit", value: `${mentionLimit} per message`, inline: true }
                    )
                    .setFooter({ text: "Use /automod remove to delete this rule" });

                await interaction.editReply({ embeds: [embed] });
            } catch (err) {
                console.error(err);
                await interaction.editReply({ content: `Failed to create rule: ${err.message}` });
            }
        }

        else if (sub === "list") {
            await interaction.deferReply({ ephemeral: true });

            try {
                const rules = await interaction.guild.autoModerationRules.fetch();

                if (rules.size === 0) {
                    return interaction.editReply({ content: "This server has no AutoMod rules yet. Use `/automod block-words` or `/automod block-spam` to create one." });
                }

                const embed = new EmbedBuilder()
                    .setTitle("🛡 AutoMod Rules")
                    .setColor(0x5865f2)
                    .setDescription(
                        rules.map(r =>
                            `**${r.name}** \`${r.id}\`\n┗ ${r.enabled ? "✅ Enabled" : "❌ Disabled"} · Trigger: \`${AutoModerationRuleTriggerType[r.triggerType] ?? r.triggerType}\``
                        ).join("\n\n")
                    )
                    .setFooter({ text: `${rules.size} rule(s) total` });

                await interaction.editReply({ embeds: [embed] });
            } catch (err) {
                console.error(err);
                await interaction.editReply({ content: `Failed to fetch rules: ${err.message}` });
            }
        }

        else if (sub === "remove") {
            const ruleId = interaction.options.getString("rule-id");
            await interaction.deferReply({ ephemeral: true });

            try {
                await interaction.guild.autoModerationRules.delete(ruleId);
                await interaction.editReply({ content: `✅ AutoMod rule \`${ruleId}\` has been removed.` });
            } catch (err) {
                console.error(err);
                await interaction.editReply({ content: `Failed to remove rule. Make sure the ID is correct (use \`/automod list\` to find it).` });
            }
        }
    }
};
