# Stonehaven Discord Setup Bot

This is a Node.js / discord.js starter bot for the five Stonehaven servers. It creates the selected server's roles, categories, and channels. It skips existing names so a rerun does not intentionally duplicate them.

## Important limitations and safety
- Create the five Discord servers yourself first, then invite this bot to each server.
- Run `/stonehaven-setup` separately in each server and choose its matching layout.
- The bot does not create Discord servers, assign roles to members, or grant Roblox ranks.
- It never requests Administrator. Invite it with Manage Roles, Manage Channels, View Channels, Send Messages, Read Message History, and Use Application Commands.
- Place the bot's own role above the roles it needs to create/manage.
- Existing categories are left as-is. Review channel permissions manually before adding confidential records.
- This starter uses role names as a starting point; review the resulting role list and private access before going live. Do not put real sensitive investigations or staff cases in an unreviewed setup.
- Discord's role cap is checked before each creation. The cap includes @everyone.

## Setup
1. Install Node.js 20 or newer on a Node hosting service.
2. Upload this project or its ZIP to the host.
3. Set `DISCORD_TOKEN` and `CLIENT_ID` as private environment variables/secrets. Never paste the token into chat or commit it to GitHub.
4. Run `npm install`, then `npm start`.
5. In Discord Developer Portal, enable the bot and generate an OAuth2 invite with scopes `bot` and `applications.commands`. Grant only the permissions listed above.
6. Invite the bot to each of your five existing Stonehaven servers.
7. In each server, run `/stonehaven-setup` and select the matching template.

## Mobile note
You can manage the project from an iPhone browser, but the bot itself needs a Node.js host that stays online. Cloudflare Workers are not suitable for this discord.js Gateway bot.

## Discord management commands

The bot also provides management workflows inside Discord:

- `/stonehaven-promotion-request`: submit a rank request in a private review channel. Vice Chairman of the Board+ can approve or reject it using the message buttons. Approval updates the Discord rank role only; it does not update a Roblox group rank.
- `/stonehaven-activity-log`: manually record a member's activity minutes, activity type and supporting details in a designated staff activity channel.
- `/stonehaven-activity-summary`: total the latest 100 bot activity records from the last seven days for one member. This is a recorded-activity summary, not an automatic quota decision.
- `/stonehaven-staff-record` and `/stonehaven-staff-history`: create and review personnel notes, warnings, recognition and status records in a restricted channel.

Configure and test these commands in private channels before using them for real personnel records. Restrict access to the chosen channels; the bot does not automatically make a selected channel private. Activity minutes are entered by authorised staff and are not independently verified by the bot. Per-rank quota targets have not been configured.
