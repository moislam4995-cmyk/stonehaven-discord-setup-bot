require("dotenv").config();
const {
  Client, GatewayIntentBits, REST, Routes, SlashCommandBuilder,
  PermissionFlagsBits, ChannelType
} = require("discord.js");
const { channelGroups, privateCodes, rolesFor } = require("./templates");

const token = process.env.DISCORD_TOKEN;
const clientId = process.env.CLIENT_ID;
if (!token || !clientId) throw new Error("Set DISCORD_TOKEN and CLIENT_ID in your host's secret/environment settings.");

const choices = [
  ["main","Stonehaven Correctional Facility"],
  ["admin","Stonehaven Administration"],
  ["intelligence","Stonehaven Intelligence"],
  ["headquarters","Stonehaven Department Headquarters"],
  ["standards","Stonehaven Staff Standards"]
];
const command = new SlashCommandBuilder()
  .setName("stonehaven-setup")
  .setDescription("Build the selected Stonehaven server layout")
  .addStringOption(o => o.setName("server").setDescription("Choose this server's layout").setRequired(true)
    .addChoices(...choices.map(([value,name]) => ({name,value}))))
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild);

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

async function setup(guild, key) {
  const desiredRoles = [...new Set(rolesFor(key))];
  const roleCap = 250; // Includes @everyone.
  let createdRoles = 0, skippedRoles = 0, createdCategories = 0, createdChannels = 0, skippedChannels = 0;

  for (const name of desiredRoles) {
    if (guild.roles.cache.some(r => r.name === name)) { skippedRoles++; continue; }
    if (guild.roles.cache.size >= roleCap) {
      throw new Error(`Role limit reached. Created ${createdRoles} roles before stopping; remove unused roles or reduce this template.`);
    }
    await guild.roles.create({
      name,
      color: name.includes("Director") || name.includes("Founder") || name.includes("Chairman") ? 0xC9A45C : 0x333333,
      mentionable: false,
      reason: "Stonehaven server template setup"
    });
    createdRoles++;
  }

  const everyone = guild.roles.everyone;
  const allowedRoleNames = new Set(
    desiredRoles.filter(n => privateCodes[key].some(code => n.startsWith(code + " ")))
  );

  for (const group of channelGroups[key]) {
    const categoryName = group[0];
    let category = guild.channels.cache.find(c => c.type === ChannelType.GuildCategory && c.name === categoryName);
    const isPrivate = privateCodes[key].length > 0 &&
      (categoryName.includes("INTELLIGENCE") || categoryName.includes("INVESTIGATION") ||
       categoryName.includes("EVIDENCE") || categoryName.includes("PERSONNEL") ||
       categoryName.includes("STANDARDS") || categoryName.includes("CONDUCT") ||
       categoryName.includes("COMPLIANCE") || categoryName.includes("RECORDS") ||
       categoryName.includes("PERSONNEL SUPPORT") || categoryName.includes("FACILITY ADMINISTRATION") ||
       categoryName.includes("LEADERSHIP") || categoryName.includes("HEADQUARTERS") ||
       categoryName.includes("DEPARTMENT LEADERSHIP") || categoryName.includes("SHARED OPERATIONS"));

    if (!category) {
      const permissionOverwrites = isPrivate
        ? [
            { id: everyone.id, deny: [PermissionFlagsBits.ViewChannel] },
            ...[...allowedRoleNames].map(n => guild.roles.cache.find(r => r.name === n)).filter(Boolean)
              .map(r => ({ id: r.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.ReadMessageHistory] }))
          ]
        : [];
      category = await guild.channels.create({
        name: categoryName,
        type: ChannelType.GuildCategory,
        permissionOverwrites,
        reason: "Stonehaven server template setup"
      });
      createdCategories++;
    }

    for (const channelName of group.slice(1)) {
      const type = /lounge|meeting|room|briefing/i.test(channelName) ? ChannelType.GuildVoice : ChannelType.GuildText;
      const exists = guild.channels.cache.find(c => c.name === channelName && c.parentId === category.id);
      if (exists) { skippedChannels++; continue; }
      await guild.channels.create({
        name: channelName,
        type,
        parent: category.id,
        reason: "Stonehaven server template setup"
      });
      createdChannels++;
    }
  }
  return { createdRoles, skippedRoles, createdCategories, createdChannels, skippedChannels };
}

client.once("ready", async () => {
  const rest = new REST({ version: "10" }).setToken(token);
  await rest.put(Routes.applicationCommands(clientId), { body: [command.toJSON()] });
  console.log(`Stonehaven setup bot online as ${client.user.tag}`);
});

client.on("interactionCreate", async interaction => {
  if (!interaction.isChatInputCommand() || interaction.commandName !== "stonehaven-setup") return;
  if (!interaction.memberPermissions?.has(PermissionFlagsBits.ManageGuild)) {
    return interaction.reply({ content: "You need Manage Server to run this setup.", ephemeral: true });
  }
  await interaction.deferReply({ ephemeral: true });
  try {
    const key = interaction.options.getString("server", true);
    const result = await setup(interaction.guild, key);
    await interaction.editReply(
      `Setup finished for **${interaction.guild.name}**. Roles created: ${result.createdRoles}; roles already present: ${result.skippedRoles}; categories created: ${result.createdCategories}; channels created: ${result.createdChannels}; channels already present: ${result.skippedChannels}.`
    );
  } catch (err) {
    console.error(err);
    await interaction.editReply(`Setup stopped safely: ${String(err.message || err).slice(0, 1500)}`);
  }
});

client.login(token);
