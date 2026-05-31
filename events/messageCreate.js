const { EmbedBuilder, PermissionFlagsBits, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");
const { getPrefix, setPrefix, DEFAULT_PREFIX } = require("../utils/prefixes");
const { getRandom, COLORS } = require("../commands/8ball");
const { SUPPORT_URL } = require("../commands/support");

module.exports = {
    name: "messageCreate",

    async execute(message) {
        if (message.author.bot || !message.guild) return;

        const prefix = getPrefix(message.guild.id);
        if (!message.content.startsWith(prefix)) return;

        const args = message.content.slice(prefix.length).trim().split(/\s+/);
        const cmd = args.shift().toLowerCase();

        async function send(data) {
            return message.channel.send(data).catch(() => {});
        }

        // ── setprefix ─────────────────────────────────────────────────────────
        if (cmd === "setprefix") {
            if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
                return send({ embeds: [new EmbedBuilder().setColor(0xed4245).setDescription("You need Administrator permission to change the prefix.")] });
            }
            const newPrefix = args[0];
            if (!newPrefix || newPrefix.length > 5) {
                return send({ embeds: [new EmbedBuilder().setColor(0xed4245).setDescription("Provide a prefix (max 5 characters). Example: `,setprefix !`")] });
            }
            setPrefix(message.guild.id, newPrefix);
            return send({
                embeds: [new EmbedBuilder().setColor(0x57f287)
                    .setTitle("Prefix Updated")
                    .setDescription(`Prefix is now \`${newPrefix}\`\nExample: \`${newPrefix}help\``)
                    .setFooter({ text: "Klein" }).setTimestamp()]
            });
        }

        // ── ping ──────────────────────────────────────────────────────────────
        if (cmd === "ping") {
            const ws = message.client.ws.ping;
            return send({
                embeds: [new EmbedBuilder().setColor(ws < 200 ? 0x57f287 : ws < 400 ? 0xfee75c : 0xed4245)
                    .setTitle("Latency").addFields({ name: "Websocket", value: `${ws}ms`, inline: true })
                    .setFooter({ text: "Klein" }).setTimestamp()]
            });
        }

        // ── 8ball ─────────────────────────────────────────────────────────────
        if (cmd === "8ball" || cmd === "8b") {
            const question = args.join(" ");
            if (!question) return send({ embeds: [new EmbedBuilder().setColor(0xed4245).setDescription(`Usage: \`${prefix}8ball <question>\``)] });
            const response = getRandom();
            return send({
                embeds: [new EmbedBuilder().setColor(COLORS[response.type])
                    .setTitle("8ball")
                    .addFields({ name: "Question", value: question }, { name: "Answer", value: response.text })
                    .setFooter({ text: "Klein" }).setTimestamp()]
            });
        }

        // ── coinflip ──────────────────────────────────────────────────────────
        if (cmd === "coinflip" || cmd === "cf") {
            const result = Math.random() < 0.5 ? "Heads" : "Tails";
            return send({
                embeds: [new EmbedBuilder().setColor(result === "Heads" ? 0xfee75c : 0x5865f2)
                    .setTitle("Coin Flip").setDescription(`**${result}**`)
                    .setFooter({ text: `Flipped by ${message.author.tag} · Klein` }).setTimestamp()]
            });
        }

        // ── serverinfo ────────────────────────────────────────────────────────
        if (cmd === "serverinfo" || cmd === "si") {
            const guild = message.guild;
            await guild.fetch();
            const owner = await guild.fetchOwner();
            const createdAt = Math.floor(guild.createdTimestamp / 1000);
            const text = guild.channels.cache.filter(c => c.type === 0).size;
            const voice = guild.channels.cache.filter(c => c.type === 2).size;
            const boostTiers = ["No tier", "Tier 1", "Tier 2", "Tier 3"];
            return send({
                embeds: [new EmbedBuilder().setColor(0x5865f2).setTitle(guild.name)
                    .setThumbnail(guild.iconURL({ size: 256 }))
                    .addFields(
                        { name: "Owner", value: owner.user.tag, inline: true },
                        { name: "Created", value: `<t:${createdAt}:D>`, inline: true },
                        { name: "Members", value: `${guild.memberCount}`, inline: true },
                        { name: "Channels", value: `${text} text · ${voice} voice`, inline: true },
                        { name: "Boost", value: `${boostTiers[guild.premiumTier]} (${guild.premiumSubscriptionCount})`, inline: true }
                    ).setFooter({ text: "Klein" }).setTimestamp()]
            });
        }

        // ── userinfo ──────────────────────────────────────────────────────────
        if (cmd === "userinfo" || cmd === "ui") {
            const target = message.mentions.users.first() ?? message.author;
            const member = await message.guild.members.fetch(target.id).catch(() => null);
            const accountCreated = Math.floor(target.createdTimestamp / 1000);
            const joinedAt = member ? Math.floor(member.joinedTimestamp / 1000) : null;
            return send({
                embeds: [new EmbedBuilder().setColor(member?.displayColor || 0x5865f2)
                    .setTitle(target.tag).setThumbnail(target.displayAvatarURL({ size: 256 }))
                    .addFields(
                        { name: "User ID", value: `\`${target.id}\``, inline: true },
                        { name: "Account Created", value: `<t:${accountCreated}:D>`, inline: false },
                        ...(joinedAt ? [{ name: "Joined Server", value: `<t:${joinedAt}:D>`, inline: false }] : [])
                    ).setFooter({ text: "Klein" }).setTimestamp()]
            });
        }

        // ── avatar ────────────────────────────────────────────────────────────
        if (cmd === "avatar" || cmd === "av") {
            const target = message.mentions.users.first() ?? message.author;
            const url = target.displayAvatarURL({ size: 1024, extension: "png" });
            return send({
                embeds: [new EmbedBuilder().setColor(0x5865f2)
                    .setTitle(`${target.tag}'s Avatar`).setImage(url)
                    .setDescription(`[Full size](${url})`)
                    .setFooter({ text: "Klein" }).setTimestamp()]
            });
        }

        // ── stats ─────────────────────────────────────────────────────────────
        if (cmd === "stats") {
            const client = message.client;
            const mem = (process.memoryUsage().heapUsed / 1024 / 1024).toFixed(1);
            const servers = client.guilds.cache.size;
            const users = client.guilds.cache.reduce((a, g) => a + g.memberCount, 0);
            return send({
                embeds: [new EmbedBuilder().setColor(0x5865f2).setTitle("Bot Stats")
                    .addFields(
                        { name: "Ping", value: `${client.ws.ping}ms`, inline: true },
                        { name: "Memory", value: `${mem} MB`, inline: true },
                        { name: "Servers", value: `${servers}`, inline: true },
                        { name: "Users", value: `${users.toLocaleString()}`, inline: true },
                        { name: "Node.js", value: process.version, inline: true }
                    ).setFooter({ text: "Klein" }).setTimestamp()]
            });
        }

        // ── invite ────────────────────────────────────────────────────────────
        if (cmd === "invite") {
            const link = message.client.generateInvite({
                scopes: ["bot", "applications.commands"],
                permissions: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages,
                    PermissionFlagsBits.EmbedLinks, PermissionFlagsBits.ReadMessageHistory,
                    PermissionFlagsBits.ManageMessages, PermissionFlagsBits.ManageGuild]
            });
            return send({
                embeds: [new EmbedBuilder().setColor(0x5865f2).setTitle("Invite Klein").setDescription(`[Click here to add Klein to your server](${link})`).setFooter({ text: "Klein" })],
                components: [new ActionRowBuilder().addComponents(new ButtonBuilder().setLabel("Add to Server").setStyle(ButtonStyle.Link).setURL(link))]
            });
        }

        // ── support ───────────────────────────────────────────────────────────
        if (cmd === "support" || cmd === "sv") {
            return send({
                embeds: [new EmbedBuilder().setColor(0x5865f2).setTitle("Klein Support Server").setDescription("Join the support server for help, bug reports and suggestions.").setFooter({ text: "Klein" })],
                components: [new ActionRowBuilder().addComponents(new ButtonBuilder().setLabel("Join Support Server").setStyle(ButtonStyle.Link).setURL(SUPPORT_URL))]
            });
        }

        // ── purge ─────────────────────────────────────────────────────────────
        if (cmd === "purge" || cmd === "p") {
            if (!message.member.permissions.has(PermissionFlagsBits.ManageMessages)) {
                return send({ embeds: [new EmbedBuilder().setColor(0xed4245).setDescription("You need Manage Messages permission to use this.")] });
            }
            const amount = parseInt(args[0]);
            if (isNaN(amount) || amount < 1 || amount > 100) {
                return send({ embeds: [new EmbedBuilder().setColor(0xed4245).setDescription(`Usage: \`${prefix}purge <1-100>\``)] });
            }
            const twoWeeksAgo = Date.now() - 14 * 24 * 60 * 60 * 1000;
            const fetched = await message.channel.messages.fetch({ limit: 100 });
            const deletable = fetched.filter(m => m.createdTimestamp > twoWeeksAgo).first(amount + 1);
            const deleted = await message.channel.bulkDelete(deletable, true).catch(() => null);
            if (!deleted) return send({ embeds: [new EmbedBuilder().setColor(0xed4245).setDescription("Failed to delete. Check my permissions.")] });
            const reply = await send({ embeds: [new EmbedBuilder().setColor(0x57f287).setDescription(`Deleted **${deleted.size - 1}** message${deleted.size - 1 !== 1 ? "s" : ""}.`).setFooter({ text: "Klein" }).setTimestamp()] });
            if (reply) setTimeout(() => reply.delete().catch(() => {}), 4000);
            return;
        }

        // ── help ──────────────────────────────────────────────────────────────
        if (cmd === "help" || cmd === "h") {
            return send({
                embeds: [new EmbedBuilder().setColor(0x5865f2).setTitle("Commands")
                    .setDescription(`Current prefix: \`${prefix}\`\nAll slash commands also available via \`/\``)
                    .addFields(
                        { name: "Fun", value: `\`${prefix}8ball <question>\` · \`${prefix}coinflip\`` },
                        { name: "Utility", value: [`${prefix}ping`, `${prefix}stats`, `${prefix}serverinfo`, `${prefix}userinfo [@user]`, `${prefix}avatar [@user]`, `${prefix}invite`, `${prefix}support`].map(c => `\`${c}\``).join(" · ") },
                        { name: "Moderation", value: `\`${prefix}purge <1-100>\`` },
                        { name: "Settings", value: `\`${prefix}setprefix <prefix>\` *(Administrator only)*` }
                    ).setFooter({ text: "Klein" }).setTimestamp()]
            });
        }
    }
};
