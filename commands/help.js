module.exports = {
    name: "help",
    description: "Lists all available commands.",
    execute(message, args, client) {
        const commandList = client.commands
            .map(cmd => `**${cmd.name}** — ${cmd.description}`)
            .join("\n");
        message.reply(`Here are the available commands:\n${commandList}`);
    },
};
