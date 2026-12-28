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
    const member = await interaction.guild.members.fetchMe();
    const botPosition = member.roles.highest.position;
    const ordered = getOrder(key)
      .map(name => interaction.guild.roles.cache.find(role => role.name === name))
      .filter(Boolean);

    if (!ordered.length) throw new Error("No Stonehaven roles found. Run the setup command first.");
    if (botPosition <= Math.max(...ordered.map(role => role.position))) {
      throw new Error("Move the bot's own role above the Stonehaven roles in Server Settings → Roles, then try again.");
    }

    const updates = ordered.map((role, index) => ({
      role: role.id,
      position: Math.max(1, botPosition - 1 - index)
    }));
    await interaction.guild.roles.setPositions(updates);
    await interaction.editReply(`Done. Reordered ${ordered.length} roles. Founder & Principal is at the top of the Roblox rank hierarchy, followed by Co-Founder & Principal and the remaining ranks.`);
  } catch (error) {
    console.error(error);
    await interaction.editReply(`Role ordering stopped: ${String(error.message || error).slice(0, 1200)}`);
  }
});

client.login(token);
