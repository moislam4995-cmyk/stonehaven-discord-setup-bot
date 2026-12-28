require("dotenv").config();
const { Client, GatewayIntentBits, REST, Routes, SlashCommandBuilder, PermissionFlagsBits } = require("discord.js");
const { ranks, rolesFor } = require("./templates");

const token = process.env.DISCORD_TOKEN;
const clientId = process.env.CLIENT_ID;
if (!token || !clientId) throw new Error("Missing DISCORD_TOKEN or CLIENT_ID.");

const choices = [
  ["main","Stonehaven Correctional Facility"],
  ["admin","Stonehaven Administration"],
  ["intelligence","Stonehaven Intelligence"],
  ["headquarters","Stonehaven Department Headquarters"],
  ["standards","Stonehaven Staff Standards"]
];
const command = new SlashCommandBuilder()
  .setName("stonehaven-order-roles")
  .setDescription("Arrange Stonehaven roles from highest to lowest")
  .addStringOption(o => o.setName("server").setDescription("Choose this server").setRequired(true)
    .addChoices(...choices.map(([value,name]) => ({ name, value }))))
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles);

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

function getOrder(key) {
  const codes = key === "main" ? ["PSA","I&I","FA","CR","EAT","FC","SSD","C&M"] :
    key === "admin" ? ["PSA","FA"] :
    key === "intelligence" ? ["I&I"] :
    key === "headquarters" ? ["CR","EAT","FC","C&M"] : ["SSD"];
  const dept = codes.flatMap(c => [
    `${c} Director`, `${c} Co-Director`, `${c} Deputy Director`,
    `${c} Assistant Director`, `${c} Department Executive`,
    `${c} Senior Department Staff`, `${c} Department Staff`,
    `${c} Junior Department Staff`, `${c} Department Trainee`, `${c} Department Member`
  ]);
  const primary = [...ranks].reverse();
  const used = new Set([...primary, ...dept]);
  const remaining = rolesFor(key).filter(n => !used.has(n));
  return [...primary, ...dept, ...remaining];
}

client.once("ready", async () => {
  const rest = new REST({ version: "10" }).setToken(token);
  await rest.put(Routes.applicationCommands(clientId), { body: [command.toJSON()] });
  console.log(`Stonehaven setup bot online as ${client.user.tag}`);
});

client.on("interactionCreate", async interaction => {
  if (!interaction.isChatInputCommand() || interaction.commandName !== "stonehaven-order-roles") return;
  if (!interaction.memberPermissions?.has(PermissionFlagsBits.ManageRoles)) {
    return interaction.reply({ content: "You need Manage Roles.", ephemeral: true });
  }

  await interaction.deferReply({ ephemeral: true });
  try {
    const key = interaction.options.getString("server", true);
    const guild = interaction.guild;
    const me = await guild.members.fetchMe();
    const botHighest = me.roles.highest;

    const ordered = getOrder(key)
      .map(name => guild.roles.cache.find(role => role.name === name))
      .filter(Boolean);

    if (!ordered.length) throw new Error("No Stonehaven roles found. Check that you selected the correct server.");

    const blocked = ordered.filter(role => !role.editable);
    const movable = ordered.filter(role => role.editable);

    if (!movable.length) {
      throw new Error(`The bot cannot edit any of the ${ordered.length} matching roles. Its highest role is "${botHighest.name}" (position ${botHighest.position}). Move the bot role above the Stonehaven roles and check Manage Roles.`);
    }

    // Move from the lowest-priority role upwards. Each role is placed below
    // the bot's hierarchy, and earlier placements are not disturbed.
    let position = 1;
    const moved = [];
    for (const role of [...movable].reverse()) {
      try {
        await role.setPosition(position, { reason: "Stonehaven role hierarchy arrangement" });
        moved.push(role.name);
        position += 1;
      } catch (error) {
        const detail = error?.message || String(error);
        throw new Error(`Discord refused to move "${role.name}" (role position ${role.position}; bot highest role "${botHighest.name}" at ${botHighest.position}). ${detail}`);
      }
    }

    const skipped = blocked.map(role => role.name);
    let reply = `Done. Reordered ${moved.length} editable Stonehaven roles from highest to lowest.`;
    if (skipped.length) reply += `\\n\\nSkipped ${skipped.length} role(s) the bot cannot edit: ${skipped.join(", ")}.`;
    await interaction.editReply(reply);
  } catch (error) {
    console.error(error);
    await interaction.editReply(`Role ordering stopped: ${String(error.message || error).slice(0, 1600)}`);
  }
});

client.login(token);
