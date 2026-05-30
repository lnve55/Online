# Klein Discord Bot

A Discord bot with streaming presence and a full reminder system.

## Setup

1. Add the following to your Replit Secrets (environment variables):
   - `DISCORD_TOKEN` — your bot's token from [discord.com/developers](https://discord.com/developers/applications)
   - `CLIENT_ID` — your bot's Application ID
   - `GUILD_ID` *(optional)* — your server ID for instant slash command registration (omit for global)

2. Register slash commands:
   ```
   npm run deploy
   ```

3. Start the bot:
   ```
   npm start
   ```
   Or use the **Start Bot** workflow in Replit.

## Commands

| Command | Description |
|---|---|
| `/remind time:<duration> message:<text>` | One-time reminder — pings you when timer ends |
| `/remindpermanent interval:<duration> message:<text>` | Repeating reminder — pings you every interval |
| `/remindlist` | View all your active reminders |
| `/clearreminder` | Cancel all your active reminders |

**Time format:** `10s`, `5m`, `2h`, `1d`

## Structure

```
index.js              — Entry point
deploy-commands.js    — Slash command registration script
handlers/
  commandHandler.js   — Loads commands into client.commands
  eventHandler.js     — Loads events from events/
commands/
  remind.js           — /remind
  remindpermanent.js  — /remindpermanent
  remindlist.js       — /remindlist
  clearreminder.js    — /clearreminder
  ping.js             — /ping
  help.js             — /help
events/
  ready.js            — Sets streaming presence on startup
  interactionCreate.js — Routes slash commands to handlers
utils/
  reminders.js        — In-memory reminder store
  parseTime.js        — Time string parser/formatter
```

## User preferences
