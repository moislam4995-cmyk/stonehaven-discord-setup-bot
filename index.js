require("dotenv").config();
const { Client, GatewayIntentBits, REST, Routes, SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, StringSelectMenuBuilder, ModalBuilder, TextInputBuilder, TextInputStyle, ChannelType } = require("discord.js");
const { ranks, rolesFor, channelGroups } = require("./templates");

const token = process.env.DISCORD_TOKEN;
const clientId = process.env.CLIENT_ID;
if (!token || !clientId) throw new Error("Missing DISCORD_TOKEN or CLIENT_ID.");

const choices = [
  ["main","Stonehaven Correctional Facility"],
  ["admin","Stonehaven Administration"],
  ["intelligence","Stonehaven Intelligence"],
  ["headquarters","Stonehaven Department Headquarters"],
  ["standards","Stonehaven Staff Standards"],
  ["sales","Stonehaven Sales Team"]
];
const command = new SlashCommandBuilder()
  .setName("stonehaven-order-roles")
  .setDescription("Arrange Stonehaven roles from highest to lowest")
  .addStringOption(o => o.setName("server").setDescription("Choose this server").setRequired(true)
    .addChoices(...choices.map(([value,name]) => ({ name, value }))))
  .setDefaultMemberPermissions(null);
const roleSetupCommand = new SlashCommandBuilder()
  .setName("stonehaven-setup-roles")
  .setDescription("Create any missing Stonehaven roles in this server")
  .addStringOption(o => o.setName("server").setDescription("Choose this server").setRequired(true)
    .addChoices(...choices.map(([value,name]) => ({ name, value }))))
  .setDefaultMemberPermissions(null);
const setRankCommand = new SlashCommandBuilder()
  .setName("stonehaven-set-rank")
  .setDescription("Assign a Stonehaven group-rank role to a member")
  .addUserOption(o => o.setName("member").setDescription("Member to update").setRequired(true))
  .addStringOption(o => o.setName("rank").setDescription("Choose the member's group rank").setRequired(true).setAutocomplete(true))
  .setDefaultMemberPermissions(null);
const displayCommand = new SlashCommandBuilder()
  .setName("stonehaven-display-main-roles")
  .setDescription("Show Stonehaven main-server roles separately in the member list")
  .setDefaultMemberPermissions(null);
const founderResetCommand = new SlashCommandBuilder()
  .setName("stonehaven-founder-reset-server")
  .setDescription("Founder-only: delete all channels and all manageable non-managed roles")
  .addBooleanOption(o => o.setName("confirm").setDescription("Confirm permanent deletion of channels and roles").setRequired(true))
  .setDefaultMemberPermissions(null);
const removeUserRolesCommand = new SlashCommandBuilder()
  .setName("stonehaven-remove-user-roles")
  .setDescription("Remove all manageable roles from a selected member")
  .addUserOption(o => o.setName("member").setDescription("Member whose roles should be removed").setRequired(true))
  .addBooleanOption(o => o.setName("confirm").setDescription("Confirm removal of all removable roles from this member").setRequired(true))
  .setDefaultMemberPermissions(null);
const channelCommand = new SlashCommandBuilder()
  .setName("stonehaven-setup-channels")
  .setDescription("DELETE all existing channels, then create the selected Stonehaven layout")
  .addStringOption(o => o.setName("server").setDescription("Choose this server").setRequired(true)
    .addChoices(...choices.map(([value,name]) => ({ name, value }))))
  .addBooleanOption(o => o.setName("confirm_delete_all").setDescription("Confirm permanent deletion of every channel in this server").setRequired(true))
  .setDefaultMemberPermissions(null);

const addLogChannelsCommand = new SlashCommandBuilder()
  .setName("stonehaven-add-log-channels")
  .setDescription("Add missing Stonehaven log channels without deleting anything")
  .addStringOption(o => o.setName("server").setDescription("Choose this server").setRequired(true)
    .addChoices(...choices.map(([value,name]) => ({ name, value }))))
  .setDefaultMemberPermissions(null);

const rebuildSalesCommand = new SlashCommandBuilder()
  .setName("stonehaven-rebuild-sales")
  .setDescription("Add missing Sales Team channels and update sales panels without deleting content")
  .setDefaultMemberPermissions(null);

const adminAccessCommand = new SlashCommandBuilder()
  .setName("stonehaven-admin-access")
  .setDescription("Set private FA and PSA channel permissions in Stonehaven Administration")
  .setDefaultMemberPermissions(null);
const invitationTypes = [
  ["combined", "Combined invitation"],
  ["main", "Main community"],
  ["administration", "Administration"],
  ["intelligence", "Intelligence"],
  ["headquarters", "Department Headquarters"],
  ["standards", "Staff Standards"],
  ["partnerships", "Partnerships"]
];
const invitationCommand = new SlashCommandBuilder()
  .setName("stonehaven-send-invitation")
  .setDescription("Send an official Stonehaven invitation to a member by DM (VCB+)")
  .addUserOption(o => o.setName("member").setDescription("Member to receive the invitation").setRequired(true))
  .addStringOption(o => o.setName("type").setDescription("Choose the invitation").setRequired(true)
    .addChoices(...invitationTypes.map(([value, name]) => ({ name, value }))))
  .setDefaultMemberPermissions(null);


const publishFormatsCommand = new SlashCommandBuilder()
  .setName("stonehaven-publish-formats")
  .setDescription("Publish official topics and message templates across all five Stonehaven servers")
  .setDefaultMemberPermissions(null);

const announcementCommand = new SlashCommandBuilder()
  .setName("stonehaven-announce")
  .setDescription("Publish a formatted official announcement")
  .addChannelOption(o => o.setName("channel").setDescription("Where to publish").setRequired(true))
  .addStringOption(o => o.setName("title").setDescription("Announcement heading").setRequired(true))
  .addStringOption(o => o.setName("details").setDescription("Full announcement details").setRequired(true))
  .addStringOption(o => o.setName("action").setDescription("What members must do").setRequired(false))
  .addStringOption(o => o.setName("effective").setDescription("Effective date/time, or use a Discord timestamp").setRequired(false))
  .addRoleOption(o => o.setName("audience").setDescription("Role to notify").setRequired(false))
  .addBooleanOption(o => o.setName("ping_here").setDescription("Notify online members with @here").setRequired(false))
  .setDefaultMemberPermissions(null);
const eventCommand = new SlashCommandBuilder()
  .setName("stonehaven-event")
  .setDescription("Publish a formatted event or session announcement")
  .addChannelOption(o => o.setName("channel").setDescription("Where to publish").setRequired(true))
  .addStringOption(o => o.setName("event").setDescription("Event or session name").setRequired(true))
  .addStringOption(o => o.setName("date_time").setDescription("Date/time; Discord timestamp supported").setRequired(true))
  .addStringOption(o => o.setName("details").setDescription("Event details and attendance requirements").setRequired(true))
  .addStringOption(o => o.setName("location").setDescription("Roblox experience or location").setRequired(false))
  .addRoleOption(o => o.setName("audience").setDescription("Role to notify").setRequired(false))
  .addBooleanOption(o => o.setName("ping_here").setDescription("Notify online members with @here").setRequired(false))
  .setDefaultMemberPermissions(null);
const staffReportCommand = new SlashCommandBuilder()
  .setName("stonehaven-staff-report")
  .setDescription("Create a structured staff incident report")
  .addChannelOption(o => o.setName("channel").setDescription("Private report channel").setRequired(true))
  .addUserOption(o => o.setName("subject").setDescription("Member being reported").setRequired(true))
  .addStringOption(o => o.setName("incident").setDescription("Factual incident summary").setRequired(true))
  .addStringOption(o => o.setName("evidence").setDescription("Evidence links or references").setRequired(false))
  .addStringOption(o => o.setName("department").setDescription("Relevant department").setRequired(false))
  .setDefaultMemberPermissions(null);
const promotionRequestCommand = new SlashCommandBuilder()
  .setName("stonehaven-promotion-request")
  .setDescription("Submit a promotion request for leadership review")
  .addStringOption(o => o.setName("requested_rank").setDescription("Rank you are requesting").setRequired(true))
  .addStringOption(o => o.setName("reason").setDescription("Why you meet the requirements").setRequired(true))
  .addChannelOption(o => o.setName("review_channel").setDescription("Private promotion review channel").setRequired(true))
  .addStringOption(o => o.setName("evidence").setDescription("Evidence or activity links (optional)").setRequired(false))
  .setDefaultMemberPermissions(null);
const activityLogCommand = new SlashCommandBuilder()
  .setName("stonehaven-activity-log")
  .setDescription("Record verified staff activity minutes")
  .addUserOption(o=>o.setName("member").setDescription("Staff member").setRequired(true))
  .addIntegerOption(o=>o.setName("minutes").setDescription("Verified activity minutes").setMinValue(1).setMaxValue(1440).setRequired(true))
  .addStringOption(o=>o.setName("activity").setDescription("Activity type").setRequired(true).addChoices({name:"Shift",value:"Shift"},{name:"Training",value:"Training"},{name:"Session",value:"Session"},{name:"Department Work",value:"Department Work"},{name:"Other",value:"Other"}))
  .addStringOption(o=>o.setName("details").setDescription("What was completed / evidence reference").setRequired(true))
  .addChannelOption(o=>o.setName("log_channel").setDescription("Private staff activity log channel").setRequired(true))
  .setDefaultMemberPermissions(null);
const activitySummaryCommand = new SlashCommandBuilder()
  .setName("stonehaven-activity-summary")
  .setDescription("Summarise recorded staff activity over the last seven days")
  .addUserOption(o=>o.setName("member").setDescription("Staff member to review").setRequired(true))
  .addChannelOption(o=>o.setName("log_channel").setDescription("Private staff activity log channel").setRequired(true))
  .setDefaultMemberPermissions(null);

const staffRecordCommand = new SlashCommandBuilder()
  .setName("stonehaven-staff-record")
  .setDescription("Create a confidential staff note, warning, recognition or status record")
  .addUserOption(o => o.setName("member").setDescription("Staff member being recorded").setRequired(true))
  .addStringOption(o => o.setName("record_type").setDescription("Type of staff record").setRequired(true).addChoices({ name: "Confidential Note", value: "Confidential Note" }, { name: "Formal Warning", value: "Formal Warning" }, { name: "Recognition", value: "Recognition" }, { name: "Status Update", value: "Status Update" }))
  .addStringOption(o => o.setName("details").setDescription("Factual details and context").setRequired(true))
  .addChannelOption(o => o.setName("record_channel").setDescription("Private staff-records channel").setRequired(true))
  .addStringOption(o => o.setName("evidence").setDescription("Evidence link or reference (optional)").setRequired(false))
  .setDefaultMemberPermissions(null);
const staffHistoryCommand = new SlashCommandBuilder()
  .setName("stonehaven-staff-history")
  .setDescription("Search the latest staff records for a member")
  .addUserOption(o => o.setName("member").setDescription("Staff member to look up").setRequired(true))
  .addChannelOption(o => o.setName("record_channel").setDescription("Private staff-records channel").setRequired(true))
  .setDefaultMemberPermissions(null);

const applicationCommand = new SlashCommandBuilder()
  .setName("stonehaven-dept-application")
  .setDescription("Publish a structured department application")
  .addChannelOption(o => o.setName("channel").setDescription("Application review channel").setRequired(true))
  .addUserOption(o => o.setName("applicant").setDescription("Applicant").setRequired(true))
  .addStringOption(o => o.setName("department").setDescription("Department applied for").setRequired(true))
  .addStringOption(o => o.setName("motivation").setDescription("Why they want to join").setRequired(true))
  .addStringOption(o => o.setName("experience").setDescription("Relevant experience").setRequired(true))
  .addStringOption(o => o.setName("skills").setDescription("Skills they bring").setRequired(true))
  .addStringOption(o => o.setName("scenario").setDescription("Response to a judgement scenario").setRequired(false))
  .setDefaultMemberPermissions(null);
const partnershipCommand = new SlashCommandBuilder()
  .setName("stonehaven-partnership")
  .setDescription("Publish a structured partnership proposal")
  .addChannelOption(o => o.setName("channel").setDescription("Partnership review channel").setRequired(true))
  .addStringOption(o => o.setName("organisation").setDescription("Organisation name").setRequired(true))
  .addUserOption(o => o.setName("representative").setDescription("Main representative").setRequired(true))
  .addStringOption(o => o.setName("invite").setDescription("Permanent Discord invite URL").setRequired(true))
  .addStringOption(o => o.setName("proposal").setDescription("What the partnership offers").setRequired(true))
  .addStringOption(o => o.setName("members").setDescription("Approximate member count").setRequired(false))
  .setDefaultMemberPermissions(null);
const bgcCommand = new SlashCommandBuilder().setName("stonehaven-bgc-submit").setDescription("Submit a confidential department background check")
  .addStringOption(o=>o.setName("department").setDescription("Department").setRequired(true).addChoices(
    {name:"PSA",value:"PSA"},{name:"FA",value:"FA"},{name:"I&I",value:"I&I"},{name:"CR",value:"CR"},{name:"EAT",value:"EAT"},{name:"FC",value:"FC"},{name:"SSD",value:"SSD"},{name:"C&M",value:"C&M"}))
  .addStringOption(o=>o.setName("community_history").setDescription("Relevant Stonehaven community history").setRequired(true))
  .addStringOption(o=>o.setName("disciplinary_history").setDescription("Relevant Stonehaven disciplinary history, or None").setRequired(true))
  .setDefaultMemberPermissions(null);

const investigationCommand = new SlashCommandBuilder()
  .setName("investigation-case-create")
  .setDescription("Create a confidential I&I case file")
  .addChannelOption(o => o.setName("channel").setDescription("Restricted case channel").setRequired(true))
  .addStringOption(o => o.setName("case_id").setDescription("Unique case reference").setRequired(true))
  .addUserOption(o => o.setName("subject").setDescription("Subject of the case").setRequired(true))
  .addStringOption(o => o.setName("summary").setDescription("Factual case summary").setRequired(true))
  .addStringOption(o => o.setName("evidence").setDescription("Evidence links or references").setRequired(false))
  .setDefaultMemberPermissions(null);

const logEntryCommand = new SlashCommandBuilder()
  .setName("stonehaven-log-entry")
  .setDescription("Create a formatted official activity, moderation, session or decision log")
  .addChannelOption(o => o.setName("channel").setDescription("Private or designated log channel").setRequired(true))
  .addStringOption(o => o.setName("category").setDescription("Type of record").setRequired(true)
    .addChoices(
      { name: "Activity", value: "Activity" },
      { name: "Moderation", value: "Moderation" },
      { name: "Session / Training", value: "Session / Training" },
      { name: "Shift", value: "Shift" },
      { name: "Staffing / Personnel", value: "Staffing / Personnel" },
      { name: "Decision / Approval", value: "Decision / Approval" },
      { name: "Audit / System", value: "Audit / System" },
      { name: "Other", value: "Other" }
    ))
  .addStringOption(o => o.setName("title").setDescription("Short record title").setRequired(true))
  .addStringOption(o => o.setName("details").setDescription("Factual details of the record").setRequired(true))
  .addUserOption(o => o.setName("member").setDescription("Member involved (optional)").setRequired(false))
  .addStringOption(o => o.setName("reference").setDescription("Case, session or ticket reference (optional)").setRequired(false))
  .addStringOption(o => o.setName("evidence").setDescription("Evidence link or supporting reference (optional)").setRequired(false))
  .setDefaultMemberPermissions(null);

const moderationCaseCommand = new SlashCommandBuilder().setName("moderation-case").setDescription("Issue and record an official moderation action (FA only)")
  .addUserOption(o => o.setName("member").setDescription("Member receiving the action").setRequired(true))
  .addStringOption(o => o.setName("action").setDescription("Moderation action").setRequired(true).addChoices({name:"Warning",value:"Warning"},{name:"Strike",value:"Strike"},{name:"Timeout",value:"Timeout"},{name:"Ban",value:"Ban"}))
  .addStringOption(o => o.setName("reason").setDescription("Reason and policy breached").setRequired(true))
  .addChannelOption(o => o.setName("record_channel").setDescription("Restricted moderation-records channel").setRequired(true))
  .addStringOption(o => o.setName("duration").setDescription("Timeout duration such as 30m, 2h or 3d").setRequired(false))
  .addStringOption(o => o.setName("evidence").setDescription("Evidence link or reference").setRequired(false)).setDefaultMemberPermissions(null);
const moderationAppealCommand = new SlashCommandBuilder()
  .setName("moderation-appeal")
  .setDescription("Submit an appeal against a Stonehaven moderation case")
  .addStringOption(o => o.setName("case_id").setDescription("Your moderation case reference").setRequired(true))
  .addStringOption(o => o.setName("reason").setDescription("Why you believe the decision should be reviewed").setRequired(true))
  .addStringOption(o => o.setName("evidence").setDescription("Optional evidence or context").setRequired(false))
  .setDefaultMemberPermissions(null);
const moderationSearchCommand = new SlashCommandBuilder().setName("moderation-search").setDescription("Search recent moderation records by member (FA only)")
  .addUserOption(o => o.setName("member").setDescription("Member whose records to find").setRequired(true))
  .addChannelOption(o => o.setName("record_channel").setDescription("Restricted moderation-records channel").setRequired(true)).setDefaultMemberPermissions(null);
const sessionHostCommand = new SlashCommandBuilder().setName("stonehaven-session-host").setDescription("Schedule and announce an official Stonehaven session")
  .addStringOption(o => o.setName("type").setDescription("Session type").setRequired(true).addChoices({name:"Training",value:"Training"},{name:"Shift",value:"Shift"},{name:"Inspection",value:"Inspection"},{name:"Emergency Response",value:"Emergency Response"},{name:"Community Event",value:"Community Event"}))
  .addStringOption(o => o.setName("title").setDescription("Session title").setRequired(true))
  .addStringOption(o => o.setName("date_time").setDescription("Date/time; Discord timestamp supported").setRequired(true))
  .addStringOption(o => o.setName("location").setDescription("Roblox experience or meeting location").setRequired(true))
  .addStringOption(o => o.setName("details").setDescription("Instructions, requirements and details").setRequired(true))
  .addChannelOption(o => o.setName("channel").setDescription("Session announcements channel").setRequired(true))
  .addRoleOption(o => o.setName("audience").setDescription("Role to notify").setRequired(false))
  .addUserOption(o => o.setName("cohost").setDescription("Optional co-host").setRequired(false))
  .addIntegerOption(o=>o.setName("capacity").setDescription("Maximum attendee sign-ups (optional)").setMinValue(1).setMaxValue(100).setRequired(false)).setDefaultMemberPermissions(null);
const sessionUpdateCommand = new SlashCommandBuilder().setName("stonehaven-session-update").setDescription("Update an existing session announcement")
  .addChannelOption(o => o.setName("channel").setDescription("Channel containing the session post").setRequired(true))
  .addStringOption(o => o.setName("message_id").setDescription("Message ID of the session announcement").setRequired(true))
  .addStringOption(o => o.setName("date_time").setDescription("Revised date/time").setRequired(false))
  .addStringOption(o => o.setName("location").setDescription("Revised location").setRequired(false))
  .addStringOption(o => o.setName("details").setDescription("Revised session details").setRequired(false)).setDefaultMemberPermissions(null);
const sessionEndCommand = new SlashCommandBuilder().setName("stonehaven-session-end").setDescription("Mark a session as completed or cancelled")
  .addChannelOption(o => o.setName("channel").setDescription("Channel containing the session post").setRequired(true))
  .addStringOption(o => o.setName("message_id").setDescription("Message ID of the session announcement").setRequired(true))
  .addStringOption(o => o.setName("result").setDescription("Session outcome").setRequired(true).addChoices({name:"Completed",value:"Completed"},{name:"Cancelled",value:"Cancelled"}))
  .addStringOption(o => o.setName("notes").setDescription("Attendance, outcome or cancellation reason").setRequired(false)).setDefaultMemberPermissions(null);

const sessionPhaseCommand = new SlashCommandBuilder().setName("stonehaven-session-phase").setDescription("Update the current phase of an official session")
  .addChannelOption(o=>o.setName("channel").setDescription("Session announcement channel").setRequired(true))
  .addStringOption(o=>o.setName("message_id").setDescription("Official session message ID").setRequired(true))
  .addStringOption(o=>o.setName("phase").setDescription("Current session phase").setRequired(true).addChoices({name:"Briefing",value:"Briefing"},{name:"Training",value:"Training"},{name:"Practical",value:"Practical"},{name:"Evaluation",value:"Evaluation"},{name:"Debrief",value:"Debrief"}))
  .addStringOption(o=>o.setName("notes").setDescription("Optional phase instructions").setRequired(false)).setDefaultMemberPermissions(null);
const sessionAttendanceCommand = new SlashCommandBuilder().setName("stonehaven-session-attendance").setDescription("Record a member's attendance on an official session")
  .addChannelOption(o=>o.setName("channel").setDescription("Session announcement channel").setRequired(true))
  .addStringOption(o=>o.setName("message_id").setDescription("Official session message ID").setRequired(true))
  .addUserOption(o=>o.setName("member").setDescription("Member to record").setRequired(true))
  .addStringOption(o=>o.setName("status").setDescription("Attendance status").setRequired(true).addChoices({name:"Present",value:"Present"},{name:"Absent",value:"Absent"},{name:"Excused",value:"Excused"},{name:"Reserved",value:"Reserved"})).setDefaultMemberPermissions(null);
const sessionResultCommand = new SlashCommandBuilder().setName("stonehaven-session-result").setDescription("Record a member's official session result")
  .addChannelOption(o=>o.setName("channel").setDescription("Session announcement channel").setRequired(true))
  .addStringOption(o=>o.setName("message_id").setDescription("Official session message ID").setRequired(true))
  .addUserOption(o=>o.setName("member").setDescription("Member being assessed").setRequired(true))
  .addStringOption(o=>o.setName("result").setDescription("Assessment result").setRequired(true).addChoices({name:"Passed",value:"Passed"},{name:"Failed",value:"Failed"},{name:"Pending",value:"Pending"}))
  .addStringOption(o=>o.setName("notes").setDescription("Optional assessor feedback").setRequired(false)).setDefaultMemberPermissions(null);
const sessionRosterCommand = new SlashCommandBuilder().setName("stonehaven-session-roster").setDescription("View the attendance and results recorded for a session")
  .addChannelOption(o=>o.setName("channel").setDescription("Session announcement channel").setRequired(true))
  .addStringOption(o=>o.setName("message_id").setDescription("Official session message ID").setRequired(true)).setDefaultMemberPermissions(null);

const sessionSignupCommand = new SlashCommandBuilder().setName("stonehaven-session-signup").setDescription("Add or remove a member from a session attendee list")
  .addChannelOption(o=>o.setName("channel").setDescription("Session announcement channel").setRequired(true))
  .addStringOption(o=>o.setName("message_id").setDescription("Session announcement message ID").setRequired(true))
  .addUserOption(o=>o.setName("member").setDescription("Member to add or remove").setRequired(true))
  .addStringOption(o=>o.setName("action").setDescription("Add or remove attendee").setRequired(true).addChoices({name:"Add",value:"Join"},{name:"Remove",value:"Leave"})).setDefaultMemberPermissions(null);
const sessionStaffCommand = new SlashCommandBuilder().setName("stonehaven-session-staff").setDescription("Assign or remove an assistant or session admin")
  .addChannelOption(o=>o.setName("channel").setDescription("Session announcement channel").setRequired(true))
  .addStringOption(o=>o.setName("message_id").setDescription("Official session message ID").setRequired(true))
  .addUserOption(o=>o.setName("assistant").setDescription("Staff member to assign or remove").setRequired(true))
  .addStringOption(o=>o.setName("staff_type").setDescription("Choose the session role").setRequired(true).addChoices({name:"Assistant",value:"Assistant"},{name:"Session Admin",value:"Session Admin"}))
  .addStringOption(o=>o.setName("action").setDescription("Assign or remove").setRequired(true).addChoices({name:"Assign",value:"Assign"},{name:"Remove",value:"Remove"})).setDefaultMemberPermissions(null);
const channelPermissionsCommand = new SlashCommandBuilder()
  .setName("stonehaven-channel-permissions")
  .setDescription("Configure every category and channel using Stonehaven Discord roles")
  .addStringOption(o => o.setName("server").setDescription("Choose this server").setRequired(true)
    .addChoices(...choices.map(([value,name]) => ({ name, value }))))
  .setDefaultMemberPermissions(null);

const departmentAppointmentCommand = new SlashCommandBuilder()
  .setName("stonehaven-dept-appoint")
  .setDescription("Appoint or remove a member from a Stonehaven department")
  .addUserOption(o => o.setName("member").setDescription("Staff member").setRequired(true))
  .addStringOption(o => o.setName("department").setDescription("Department").setRequired(true).addChoices(
    { name: "Personnel Support Agency (PSA)", value: "PSA" },
    { name: "Intelligence & Investigations (I&I)", value: "I&I" },
    { name: "Facility Administration (FA)", value: "FA" },
    { name: "Community Relations (CR)", value: "CR" },
    { name: "Events & Activities Team (EAT)", value: "EAT" },
    { name: "Facility Command (FC)", value: "FC" },
    { name: "Staff Standards Department (SSD)", value: "SSD" },
    { name: "Communications & Media (C&M)", value: "C&M" },
    { name: "Sales Team (ST)", value: "ST" }
  ))
  .addStringOption(o => o.setName("position").setDescription("Department appointment").setRequired(true).addChoices(
    { name: "Director", value: "Director" },
    { name: "Co-Director", value: "Co-Director" },
    { name: "Deputy Director", value: "Deputy Director" },
    { name: "Assistant Director", value: "Assistant Director" },
    { name: "Department Executive", value: "Department Executive" },
    { name: "Senior Department Staff", value: "Senior Department Staff" },
    { name: "Department Staff", value: "Department Staff" },
    { name: "Junior Department Staff", value: "Junior Department Staff" },
    { name: "Department Trainee", value: "Department Trainee" },
    { name: "Department Member", value: "Department Member" }
  ))
  .addStringOption(o => o.setName("action").setDescription("Appointment action").setRequired(true).addChoices(
    { name: "Appoint", value: "appoint" },
    { name: "Remove", value: "remove" }
  ))
  .setDefaultMemberPermissions(null);

const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent], rest: { timeout: 15000 } });

// Diagnostic logging for Discord REST traffic. These events help distinguish
// requests queued by rate limits from requests that reach Discord and fail.
client.rest.on("debug", message => {
  if (/role|rate|429|request|response/i.test(String(message))) {
    console.log(`[discord-rest:debug] ${String(message).slice(0, 1000)}`);
  }
});
client.rest.on("rateLimited", info => {
  console.warn("[discord-rest:rateLimited]", JSON.stringify(info, (key, value) =>
    typeof value === "bigint" ? value.toString() : value
  ).slice(0, 2000));
});
client.rest.on("response", data => {
  const response = data?.response;
  console.log("[discord-rest:response]", JSON.stringify({
    method: data?.request?.method,
    route: data?.request?.route,
    status: response?.status,
    retries: data?.retries,
    latency: data?.latency
  }));
});
client.rest.on("invalidRequestWarning", data => {
  console.warn("[discord-rest:invalidRequestWarning]", JSON.stringify(data).slice(0, 2000));
});

const ownerRanks = ["Co-Founder & Principal", "Founder & Principal"];
const normalizeServerName = name => String(name || "").normalize("NFKC").replace(/[\\u00A0\\u200B-\\u200D\\uFEFF]/g, " ").trim().replace(/\\s+/g, " ").toLowerCase();
const serverNames = Object.fromEntries(choices.map(([key, name]) => [normalizeServerName(name), key]));
// Stable Discord guild IDs take priority over server display names.
const serverIds = {
  "1587583302666027122": "sales"
};

// Central command access policy. Rank positions use the ranks array (lowest to highest).
const commandAccess = {
  "stonehaven-order-roles": { all: "Chairman of the Board" },
  "stonehaven-setup-roles": { all: "Chairman of the Board" },
  "stonehaven-set-rank": { all: "Deputy Facility Director" },
  "stonehaven-display-main-roles": { main: "Chairman of the Board" },
  "stonehaven-setup-channels": { all: "Chairman of the Board" },
  "stonehaven-add-log-channels": { all: "Chairman of the Board" },
  "stonehaven-rebuild-sales": { sales: "Chairman of the Board" },
  "stonehaven-remove-user-roles": { all: "Chairman of the Board" },
  "stonehaven-admin-access": { admin: "Chairman of the Board" },
  "stonehaven-channel-permissions": { all: "Chairman of the Board" },
  "stonehaven-send-invitation": { all: "Vice Chairman of the Board" },
  "stonehaven-publish-formats": { all: "Vice Chairman of the Board" },
  "stonehaven-announce": { all: "Vice Chairman of the Board" },
  "stonehaven-event": { all: "Vice Chairman of the Board" },
  "stonehaven-staff-report": { all: "Vice Chairman of the Board" },
  "stonehaven-promotion-request": { main: "Cadet Officer" },
  "stonehaven-activity-log": { main: "Cadet Officer" },
  "stonehaven-activity-summary": { main: "Commander" },
  "stonehaven-staff-record": { all: "Vice Chairman of the Board" },
  "stonehaven-staff-history": { all: "Vice Chairman of the Board" },
  "stonehaven-dept-application": { all: "Vice Chairman of the Board" },
  "stonehaven-bgc-submit": { all: "Department Member" },
  "stonehaven-partnership": { all: "Vice Chairman of the Board" },
  "investigation-case-create": { all: "Vice Chairman of the Board" },
  "stonehaven-log-entry": { all: "Vice Chairman of the Board" },
  "moderation-case": { admin: "Prison Inspector" },
  "moderation-search": { admin: "Prison Inspector" },
  "stonehaven-session-host": { main: "Commander" },
  "stonehaven-session-update": { main: "Commander" },
  "stonehaven-session-end": { main: "Commander" },
  "stonehaven-session-phase": { main: "Commander" },
  "stonehaven-session-attendance": { main: "Commander" },
  "stonehaven-session-result": { main: "Commander" },
  "stonehaven-session-roster": { main: "Commander" },
  "stonehaven-session-staff": { main: "Commander" },
  "stonehaven-dept-appoint": { all: "Deputy Facility Director" }
};

function memberHasRank(member, minimumRank) {
  if (ownerRanks.some(name => member.roles.cache.some(role => role.name === name))) return true;
  const minimumIndex = ranks.indexOf(minimumRank);
  if (minimumIndex < 0) return false;
  return member.roles.cache.some(role => {
    const index = ranks.indexOf(role.name);
    return index >= minimumIndex;
  });
}

function departmentForCommand(commandName) {
  if (/^(investigation-|intelligence-|evidence-|case-assign|case-review|restricted-record)/.test(commandName)) return { code: "I&I", server: "intelligence" };
  if (/^(conduct-|standards-|compliance-|audit-|access-record|recommendation-)/.test(commandName)) return { code: "SSD", server: "standards" };
  if (/^moderation-/.test(commandName)) return { code: "FA", server: "admin" };
  return null;
}

function memberHasDepartment(member, code) {
  return member.roles.cache.some(role =>
    role.name.startsWith(`${code} `) &&
    /(Director|Co-Director|Deputy Director|Assistant Director|Department Executive|Senior Department Staff|Department Staff|Junior Department Staff|Department Trainee|Department Member|Officer|Investigator|Analyst|Evidence|Case|Reviewer|Auditor|Support|Trainer|Assessor|Custodian|Coordinator|Liaison|Team)$/.test(role.name)
  );
}

function commandAccessError(interaction) {
  const serverKey = serverIds[interaction.guildId] || serverIds[interaction.guild?.id] || serverNames[normalizeServerName(interaction.guild?.name)];
  if (!serverKey) return "This command can only be used in an official Stonehaven server.";
  if (["stonehaven-session-signup","stonehaven-session-attendance"].includes(interaction.commandName)) return serverKey === "main" ? null : "Session management is only available in the Main server.";
  if (interaction.commandName === "moderation-appeal") return serverKey === "main" ? null : "Moderation appeals can only be submitted in the Stonehaven Main server.";
  if (interaction.commandName === "stonehaven-bgc-submit") {
    const dept = interaction.options.getString("department");
    const allowed = {admin:["PSA","FA"],intelligence:["I&I"],headquarters:["CR","EAT","FC","C&M"],standards:["SSD"]};
    return allowed[serverKey]?.includes(dept) ? null : "Submit this BGC in the server hosting that department.";
  }

  // The Discord server owner and the two principals bypass rank and department checks.
  if (interaction.guild?.ownerId === interaction.user.id ||
      ownerRanks.some(name => interaction.member.roles.cache.some(role => role.name === name))) return null;

  const department = departmentForCommand(interaction.commandName);
  if (department) {
    if (serverKey !== department.server) return `This command is only available in Stonehaven ${department.server === "intelligence" ? "Intelligence" : "Staff Standards"}.`;
    if (!memberHasDepartment(interaction.member, department.code)) {
      return `You must be appointed to **${department.code}** to use this command. Holding a Roblox group rank alone does not grant department access.`;
    }
  }

  const policy = commandAccess[interaction.commandName];
  if (!policy) return "This command has no access policy configured yet.";
  const minimumRank = policy[serverKey] || policy.all;
  if (!minimumRank) return "This command is not enabled in this Stonehaven server.";
  if (!memberHasRank(interaction.member, minimumRank)) {
    return `You need **${minimumRank}+** to use this command here.`;
  }
  return null;
}

function getOrder(key) {
  const codes = key === "main" ? ["PSA","I&I","FA","CR","EAT","FC","SSD","C&M"] :
    key === "admin" ? ["PSA","FA"] :
    key === "intelligence" ? ["I&I"] :
    key === "headquarters" ? ["CR","EAT","FC","C&M"] : key === "sales" ? ["ST"] : ["SSD"];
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
  await rest.put(Routes.applicationCommands(clientId), { body: [bgcCommand.toJSON(), command.toJSON(), roleSetupCommand.toJSON(), setRankCommand.toJSON(), displayCommand.toJSON(), channelCommand.toJSON(), addLogChannelsCommand.toJSON(), rebuildSalesCommand.toJSON(), founderResetCommand.toJSON(), removeUserRolesCommand.toJSON(), adminAccessCommand.toJSON(), invitationCommand.toJSON(), publishFormatsCommand.toJSON(), announcementCommand.toJSON(), eventCommand.toJSON(), staffReportCommand.toJSON(), promotionRequestCommand.toJSON(), activityLogCommand.toJSON(), activitySummaryCommand.toJSON(), staffRecordCommand.toJSON(), staffHistoryCommand.toJSON(), applicationCommand.toJSON(), partnershipCommand.toJSON(), investigationCommand.toJSON(), channelPermissionsCommand.toJSON(), logEntryCommand.toJSON(), moderationCaseCommand.toJSON(), moderationSearchCommand.toJSON(), moderationAppealCommand.toJSON(), sessionHostCommand.toJSON(), sessionUpdateCommand.toJSON(), sessionEndCommand.toJSON(), sessionPhaseCommand.toJSON(), sessionAttendanceCommand.toJSON(), sessionResultCommand.toJSON(), sessionRosterCommand.toJSON(), sessionSignupCommand.toJSON(), sessionStaffCommand.toJSON(), departmentAppointmentCommand.toJSON()] });
  console.log(`Stonehaven setup bot online as ${client.user.tag}`);
});

client.on("guildMemberAdd", async member => {
  // Welcome messages are only sent in the public Stonehaven main server.
  if (member.guild.name !== "Stonehaven Correctional Facility") return;

  try {
    const welcomeChannel = member.guild.channels.cache.find(
      channel => channel.name === "welcome" && channel.isTextBased()
    );
    const rulesChannel = member.guild.channels.cache.find(
      channel => channel.name === "server-rules" && channel.isTextBased()
    );
    const howToJoinChannel = member.guild.channels.cache.find(
      channel => channel.name === "how-to-join" && channel.isTextBased()
    );

    const embed = new EmbedBuilder()
      .setColor(0xC9A45C)
      .setTitle("Welcome to Stonehaven Correctional Facility")
      .setDescription(
        `Welcome ${member}!

We're glad to have you here. Please read **#server-rules** and visit **#how-to-join** to learn more about Stonehaven.

Roblox account verification will be available through RoWifi once our Roblox community is created.`
      )
      .setThumbnail(member.user.displayAvatarURL({ size: 256 }))
      .setFooter({ text: "Stonehaven Correctional Facility • Official Community" })
      .setTimestamp();

    if (welcomeChannel) {
      await welcomeChannel.send({ embeds: [embed], allowedMentions: { users: [member.id] } });
    } else {
      console.warn(`Welcome channel not found in ${member.guild.name}; public welcome skipped.`);
    }

    const dmEmbed = new EmbedBuilder()
      .setColor(0xC9A45C)
      .setTitle("Welcome to Stonehaven!")
      .setDescription(
        `Hello ${member.user.username}, and welcome to **Stonehaven Correctional Facility**! We're pleased to have you with us.\n\n**Start here:**\n${rulesChannel ? `📜 Read the rules: ${rulesChannel.toString()}` : "📜 Please read the server rules."}\n${howToJoinChannel ? `🚪 How to get involved: ${howToJoinChannel.toString()}` : "🚪 Visit the how-to-join information channel."}\n\nPlease be respectful, follow staff instructions and keep all activity within the server rules. If you need help, contact a member of staff.\n\n**Welcome aboard.**`
      )
      .setThumbnail(member.user.displayAvatarURL({ size: 256 }))
      .setFooter({ text: "Stonehaven Correctional Facility • Official Community" })
      .setTimestamp();

    try {
      await member.send({ embeds: [dmEmbed], allowedMentions: { parse: [] } });
    } catch (dmError) {
      console.warn(`Could not DM new member ${member.user.tag}; their DMs may be closed:`, dmError.code || dmError.message);
    }
  } catch (error) {
    console.error(`Failed to welcome ${member.user.tag} in ${member.guild.name}:`, error);
  }
});


client.on("interactionCreate", async interaction => {
  try {
    if (interaction.isButton() && interaction.customId === "stonehaven_sales_open_ticket") {
      const modal = new ModalBuilder().setCustomId("stonehaven_sales_order_modal").setTitle("Open a Stonehaven order");
      modal.addComponents(
        new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId("item").setLabel("What would you like to purchase?").setStyle(TextInputStyle.Short).setMaxLength(100).setRequired(true)),
        new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId("amount").setLabel("Robux price (R$)").setStyle(TextInputStyle.Short).setMaxLength(12).setPlaceholder("Example: 2000").setRequired(true)),
        new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId("roblox_item").setLabel("Roblox gamepass / product link").setStyle(TextInputStyle.Short).setMaxLength(300).setRequired(true)),
        new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId("notes").setLabel("Extra details (optional)").setStyle(TextInputStyle.Paragraph).setMaxLength(500).setRequired(false))
      );
      return interaction.showModal(modal);
    }

    if (interaction.isModalSubmit() && interaction.customId === "stonehaven_sales_order_modal") {
      await interaction.deferReply({ ephemeral: true });
      if (interaction.guildId !== "1587583302666027122") return interaction.editReply("Orders can only be opened in the official Stonehaven Sales Team server.");
      const item = interaction.fields.getTextInputValue("item").trim();
      const rawAmount = interaction.fields.getTextInputValue("amount").replace(/[,\s]/g, "");
      const amount = Number(rawAmount);
      const robloxLink = interaction.fields.getTextInputValue("roblox_item").trim();
      const notes = interaction.fields.getTextInputValue("notes").trim();
      if (!Number.isSafeInteger(amount) || amount <= 0) return interaction.editReply("Enter a valid whole-number Robux amount.");
      if (!/^https:\/\/(www\.)?roblox\.com\//i.test(robloxLink)) return interaction.editReply("Please provide a valid Roblox purchase link beginning with https://www.roblox.com/.");
      const guild = interaction.guild;
      const category = guild.channels.cache.find(ch => ch.type === ChannelType.GuildCategory && ch.name === "━━ CUSTOMER ENQUIRIES");
      if (!category) return interaction.editReply("The CUSTOMER ENQUIRIES category is missing. Ask leadership to run /stonehaven-rebuild-sales.");
      const staffRoleNames = ["Founder & Principal","Co-Founder & Principal","Sales Director","Sales Representative","Chief Sales Officer","Deputy Sales Director","Senior Sales Executive","Sales Executive","Sales Operations Manager","Senior Sales Manager","Sales Manager","Assistant Sales Manager","Senior Sales Supervisor","Sales Supervisor"];
      const staffRoles = guild.roles.cache.filter(role => staffRoleNames.includes(role.name));
      const overwrites = [
        { id: guild.roles.everyone.id, deny: ["ViewChannel"] },
        { id: interaction.user.id, allow: ["ViewChannel","SendMessages","ReadMessageHistory","AttachFiles","EmbedLinks"] }
      ];
      for (const role of staffRoles.values()) overwrites.push({ id: role.id, allow: ["ViewChannel","SendMessages","ReadMessageHistory","AttachFiles","EmbedLinks"] });
      const safeName = interaction.user.username.toLowerCase().replace(/[^a-z0-9-]/g,"").slice(0,18) || "customer";
      const ticket = await guild.channels.create({
        name: "order-" + safeName,
        type: ChannelType.GuildText,
        parent: category.id,
        topic: "STONEHAVEN_ORDER|customer=" + interaction.user.id + "|status=pending",
        permissionOverwrites: overwrites,
        reason: "Stonehaven customer order ticket"
      });
      const orderId = "SCF-" + Date.now().toString(36).toUpperCase();
      const embed = new EmbedBuilder().setColor(0xC9A45C).setTitle("🧾 Stonehaven Order " + orderId)
        .setDescription("Your order has been opened. Staff will provide the Roblox-native purchase instructions in this ticket.\n\n**Do not send money or Robux to individuals.** Payments for Stonehaven Roblox ranks, departments and virtual benefits must use Roblox-native checkout. External USD payments are not accepted for these benefits.")
        .addFields(
          {name:"Customer",value:interaction.user.toString(),inline:true},
          {name:"Item requested",value:item,inline:true},
          {name:"Robux price",value:amount.toLocaleString("en-US") + " R$",inline:true},
          {name:"Roblox purchase link supplied",value:robloxLink},
          {name:"Customer notes",value:notes || "None"},
          {name:"Payment status",value:"⏳ Awaiting staff instructions / payment"}
        ).setFooter({text:"Order ID: " + orderId + " • Not yet paid"}).setTimestamp();
      const controls = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId("stonehaven_sales_submit_payment").setLabel("Submit payment reference").setStyle(ButtonStyle.Primary),
        new ButtonBuilder().setCustomId("stonehaven_sales_mark_paid").setLabel("Mark as Paid").setStyle(ButtonStyle.Success),
        new ButtonBuilder().setCustomId("stonehaven_sales_reject").setLabel("Reject Payment").setStyle(ButtonStyle.Danger),
        new ButtonBuilder().setCustomId("stonehaven_sales_close").setLabel("Close Ticket").setStyle(ButtonStyle.Secondary)
      );
      const salesPingRoles = ["Sales Representative","Sales Supervisor","Sales Manager"];
      const pingIds = salesPingRoles.map(name => guild.roles.cache.find(role => role.name === name)?.id).filter(Boolean);
      const statusMenu = new ActionRowBuilder().addComponents(new StringSelectMenuBuilder()
        .setCustomId("stonehaven_sales_order_status")
        .setPlaceholder("Update order status (staff only)")
        .addOptions(
          {label:"Given",value:"given",description:"Mark the purchased item / service as fulfilled",emoji:"📦"},
          {label:"Rejected",value:"rejected",description:"Reject the order or request",emoji:"⛔"},
          {label:"Hold",value:"hold",description:"Place the order on hold",emoji:"⏸️"},
          {label:"Pending",value:"pending",description:"Return the order to pending review",emoji:"⏳"},
          {label:"Refund",value:"refund",description:"Record a refund decision",emoji:"💸"}
        ));
      await ticket.send({content:interaction.user.toString()+" "+pingIds.map(id=>"<@&"+id+">").join(" "),embeds:[embed],components:[controls,statusMenu],allowedMentions:{users:[interaction.user.id],roles:pingIds}});
      const log = guild.channels.cache.find(ch => ch.name === "order-created-logs" && ch.isTextBased());
      if (log) await log.send({embeds:[new EmbedBuilder().setColor(0xC9A45C).setTitle("New Stonehaven order").addFields({name:"Order ID",value:orderId,inline:true},{name:"Customer",value:interaction.user.tag+" ("+interaction.user.id+")"},{name:"Item",value:item},{name:"Amount",value:amount.toLocaleString("en-US")+" R$",inline:true},{name:"Ticket",value:ticket.toString()},{name:"Status",value:"Pending"}).setTimestamp()],allowedMentions:{parse:[]}});
      return interaction.editReply("Your order ticket is ready: " + ticket.toString());
    }

    if (interaction.isButton() && interaction.customId === "stonehaven_sales_submit_payment") {
      const modal = new ModalBuilder().setCustomId("stonehaven_sales_payment_modal:" + interaction.channelId).setTitle("Submit Roblox payment reference");
      modal.addComponents(
        new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId("transaction").setLabel("Roblox transaction / purchase reference").setStyle(TextInputStyle.Short).setMaxLength(150).setRequired(true)),
        new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId("evidence").setLabel("Roblox confirmation link or evidence").setStyle(TextInputStyle.Paragraph).setMaxLength(800).setRequired(true))
      );
      return interaction.showModal(modal);
    }

    if (interaction.isModalSubmit() && interaction.customId.startsWith("stonehaven_sales_payment_modal:")) {
      await interaction.deferReply({ephemeral:true});
      const ticket = interaction.channel;
      if (!ticket || !ticket.topic?.includes("STONEHAVEN_ORDER|")) return interaction.editReply("This is not a Stonehaven order ticket.");
      const customerId = ticket.topic.match(/customer=(\d+)/)?.[1];
      if (interaction.user.id !== customerId) return interaction.editReply("Only the customer who opened this order can submit its payment reference.");
      const transaction = interaction.fields.getTextInputValue("transaction").trim();
      const evidence = interaction.fields.getTextInputValue("evidence").trim();
      await ticket.send({embeds:[new EmbedBuilder().setColor(0xD4AF37).setTitle("Payment reference submitted").addFields({name:"Submitted by",value:interaction.user.toString()},{name:"Roblox reference",value:transaction},{name:"Evidence / confirmation",value:evidence},{name:"Verification",value:"Awaiting manual verification by authorised Stonehaven sales staff."}).setTimestamp()],allowedMentions:{parse:[]}});
      const log = interaction.guild.channels.cache.find(ch => ch.name === "payment-submission-logs" && ch.isTextBased());
      if (log) await log.send({content:"Payment reference submitted in "+ticket.toString()+" by "+interaction.user.toString()+". Manual verification required.",allowedMentions:{parse:[]}});
      const escalationIds = ["Sales Supervisor","Sales Manager","Sales Director"].map(name => interaction.guild.roles.cache.find(role => role.name === name)?.id).filter(Boolean);
      const escalation = interaction.guild.channels.cache.find(ch => ch.name === "payment-verification-logs" && ch.isTextBased());
      if (escalation && escalationIds.length) await escalation.send({content:escalationIds.map(id=>"<@&"+id+">").join(" ")+" Payment reference needs manual review in "+ticket.toString()+".",allowedMentions:{roles:escalationIds}});
      return interaction.editReply("Your payment reference has been submitted. Staff must verify it manually through Roblox before marking the order as paid.");
    }

    if (interaction.isButton() && ["stonehaven_sales_mark_paid","stonehaven_sales_reject","stonehaven_sales_close"].includes(interaction.customId)) {
      await interaction.deferReply({ephemeral:true});
      const ticket = interaction.channel;
      if (!ticket || !ticket.topic?.includes("STONEHAVEN_ORDER|")) return interaction.editReply("This is not a Stonehaven order ticket.");
      const staffNames = ["Founder & Principal","Co-Founder & Principal","Sales Director","Chief Sales Officer","Deputy Sales Director","Senior Sales Executive","Sales Executive","Sales Operations Manager","Senior Sales Manager","Sales Manager","Assistant Sales Manager","Senior Sales Supervisor","Sales Supervisor","Sales Representative"];
      const member = await interaction.guild.members.fetch(interaction.user.id);
      const isStaff = member.roles.cache.some(role => staffNames.includes(role.name));
      if (!isStaff) return interaction.editReply("Only authorised Stonehaven Sales Team staff can process or close orders.");
      const customerId = ticket.topic.match(/customer=(\d+)/)?.[1];
      const ticketMessages = await ticket.messages.fetch({limit:100});
      const orderId = ticketMessages.find(m => m.author.id === client.user.id && m.embeds[0]?.title?.startsWith("🧾 Stonehaven Order "))?.embeds[0]?.title?.replace("🧾 Stonehaven Order ","") || ticket.name;
      const currentStatus = ticket.topic.match(/status=([a-z]+)/)?.[1] || "pending";
      const action = interaction.customId;
      if (action === "stonehaven_sales_close") {
        await ticket.send({content:"🔒 Ticket closed by "+interaction.user.toString()+".",allowedMentions:{parse:[]}});
        await ticket.permissionOverwrites.edit(customerId,{SendMessages:false,ViewChannel:true}).catch(()=>{});
        await ticket.setName(("closed-"+ticket.name).slice(0,90));
        return interaction.editReply("Ticket closed. The channel has been retained as the order record.");
      }
      if (action === "stonehaven_sales_mark_paid") {
        if (currentStatus !== "pending") return interaction.editReply("This order is already marked as " + currentStatus + ".");
        const hasPaymentSubmission = ticketMessages.some(m => m.embeds.some(e => e.title === "Payment reference submitted"));
        if (!hasPaymentSubmission) return interaction.editReply("No customer payment reference has been submitted yet.");
        await ticket.send({embeds:[new EmbedBuilder().setColor(0x57F287).setTitle("✅ Order marked as paid").setDescription("Staff member: "+interaction.user.toString()+"\n\n**Important:** This action records staff confirmation only. The verifier must first independently confirm the Roblox transaction in Roblox's official transaction/purchase records.").addFields({name:"Order ID",value:orderId},{name:"Customer",value:"<@"+customerId+">"},{name:"Verified by",value:interaction.user.tag},{name:"Status",value:"Verified by staff • Ready for fulfilment"}).setTimestamp()],allowedMentions:{parse:[]}});
        await ticket.setTopic((ticket.topic||"").replace("status=pending","status=paid"));
        const log = interaction.guild.channels.cache.find(ch => ch.name === "payment-verification-logs" && ch.isTextBased());
        if (log) await log.send({embeds:[new EmbedBuilder().setColor(0x57F287).setTitle("Payment manually verified").addFields({name:"Order",value:orderId},{name:"Customer",value:"<@"+customerId+">"},{name:"Verified by",value:interaction.user.tag},{name:"Ticket",value:ticket.toString()},{name:"Status",value:"Paid • Fulfilment pending"}).setTimestamp()],allowedMentions:{parse:[]}});
        return interaction.editReply("Order marked as paid and recorded. Fulfilment can now proceed.");
      }
      if (currentStatus !== "pending") return interaction.editReply("This order is already marked as " + currentStatus + ".");
      await ticket.send({embeds:[new EmbedBuilder().setColor(0xED4245).setTitle("Payment rejected").addFields({name:"Order",value:orderId},{name:"Rejected by",value:interaction.user.tag},{name:"Status",value:"Payment rejected • Contact customer"}).setTimestamp()],allowedMentions:{parse:[]}});
      await ticket.setTopic((ticket.topic||"").replace("status=pending","status=rejected"));
      const log = interaction.guild.channels.cache.find(ch => ch.name === "payment-verification-logs" && ch.isTextBased());
      if (log) await log.send({content:"Payment rejected for "+orderId+" in "+ticket.toString()+" by "+interaction.user.toString()+".",allowedMentions:{parse:[]}});
      return interaction.editReply("Payment rejection recorded.");
    }
    if (interaction.isStringSelectMenu() && interaction.customId === "stonehaven_sales_order_status") {
      await interaction.deferReply({ephemeral:true});
      const ticket = interaction.channel;
      if (!ticket || !ticket.topic?.includes("STONEHAVEN_ORDER|")) return interaction.editReply("This is not a Stonehaven order ticket.");
      const staffNames = ["Founder & Principal","Co-Founder & Principal","Sales Director","Chief Sales Officer","Deputy Sales Director","Senior Sales Executive","Sales Executive","Sales Operations Manager","Senior Sales Manager","Sales Manager","Assistant Sales Manager","Senior Sales Supervisor","Sales Supervisor","Sales Representative"];
      const member = await interaction.guild.members.fetch(interaction.user.id);
      if (!member.roles.cache.some(role => staffNames.includes(role.name))) return interaction.editReply("Only authorised Sales Team staff can update order status.");
      const nextStatus = interaction.values[0];
      const previousStatus = ticket.topic.match(/status=([a-z]+)/)?.[1] || "pending";
      const customerId = ticket.topic.match(/customer=(\d+)/)?.[1] || "unknown";
      const messages = await ticket.messages.fetch({limit:100});
      const orderId = messages.find(m => m.author.id === client.user.id && m.embeds[0]?.title?.startsWith("🧾 Stonehaven Order "))?.embeds[0]?.title?.replace("🧾 Stonehaven Order ","") || ticket.name;
      const labels = {given:"Given / Fulfilled",rejected:"Rejected",hold:"On Hold",pending:"Pending",refund:"Refund"};
      const colours = {given:0x57F287,rejected:0xED4245,hold:0xFEE75C,pending:0x5865F2,refund:0xEB459E};
      await ticket.setTopic((ticket.topic||"").replace(/status=[a-z]+/,"status="+nextStatus));
      const update = new EmbedBuilder().setColor(colours[nextStatus]).setTitle("Order status updated")
        .addFields({name:"Order ID",value:orderId,inline:true},{name:"Customer",value:customerId==="unknown"?"Unknown":"<@"+customerId+">",inline:true},{name:"Previous status",value:previousStatus,inline:true},{name:"New status",value:labels[nextStatus]},{name:"Updated by",value:interaction.user.tag+" ("+interaction.user.id+")"},{name:"Action",value:nextStatus==="refund"?"Refund recorded for staff follow-up; this does not issue a Roblox refund.":nextStatus==="given"?"Order marked as fulfilled.":nextStatus==="rejected"?"Order marked as rejected.":nextStatus==="hold"?"Order placed on hold.":"Order returned to pending."}).setTimestamp();
      await ticket.send({embeds:[update],allowedMentions:{parse:[]}});
      const logName = nextStatus==="refund" ? "refund-logs" : nextStatus==="given" ? "order-fulfilment-logs" : "payment-verification-logs";
      const log = interaction.guild.channels.cache.find(ch => ch.name===logName && ch.isTextBased());
      if (log) await log.send({embeds:[update],content:"Order status changed in "+ticket.toString()+".",allowedMentions:{parse:[]}});
      if (nextStatus==="refund") {
        const managers = ["Sales Manager","Sales Director"].map(name=>interaction.guild.roles.cache.find(role=>role.name===name)?.id).filter(Boolean);
        const refundLog = interaction.guild.channels.cache.find(ch=>ch.name==="refund-logs" && ch.isTextBased());
        if (refundLog && managers.length) await refundLog.send({content:managers.map(id=>"<@&"+id+">").join(" ")+" Refund decision requires review for "+orderId+" in "+ticket.toString()+". No refund has been automatically issued.",allowedMentions:{roles:managers}});
      }
      return interaction.editReply("Order status updated to **"+labels[nextStatus]+"** and logged. Any refund must be handled through Roblox's official refund process.");
    }
  } catch (error) {
    console.error("Stonehaven sales ticket interaction failed:", error);
    const message = "The ticket action failed. Please check the bot permissions and try again.";
    if (interaction.deferred || interaction.replied) return interaction.followUp({content:message,ephemeral:true}).catch(()=>{});
    return interaction.reply({content:message,ephemeral:true}).catch(()=>{});
  }
});




client.on("interactionCreate", async interaction => {
  if (interaction.isAutocomplete()) {
    if (interaction.commandName !== "stonehaven-set-rank") return;
    const focused = interaction.options.getFocused().toLowerCase();
    const matches = ranks.filter(rank => rank.toLowerCase().includes(focused)).slice(0, 25);
    return interaction.respond(matches.map(rank => ({ name: rank, value: rank })));
  }
  if (!interaction.isChatInputCommand() || !["stonehaven-order-roles", "stonehaven-setup-roles", "stonehaven-set-rank", "stonehaven-display-main-roles", "stonehaven-setup-channels", "stonehaven-add-log-channels", "stonehaven-rebuild-sales", "stonehaven-founder-reset-server", "stonehaven-remove-user-roles", "stonehaven-admin-access", "stonehaven-channel-permissions", "stonehaven-send-invitation", "stonehaven-publish-formats", "stonehaven-announce", "stonehaven-event", "stonehaven-staff-report", "stonehaven-promotion-request", "stonehaven-activity-log", "stonehaven-activity-summary", "stonehaven-staff-record", "stonehaven-staff-history", "stonehaven-dept-application", "stonehaven-partnership", "investigation-case-create", "stonehaven-log-entry", "moderation-case", "moderation-search", "stonehaven-session-host", "stonehaven-session-update", "stonehaven-session-end", "stonehaven-session-phase", "stonehaven-session-attendance", "stonehaven-session-result", "stonehaven-session-roster", "stonehaven-session-signup", "stonehaven-session-staff", "stonehaven-dept-appoint"].includes(interaction.commandName)) return;
  await interaction.deferReply({ ephemeral: true });
  try {
    if (interaction.commandName === "stonehaven-founder-reset-server") {
      const isFounder = interaction.member.roles.cache.some(role => role.name === "Founder & Principal");
      const isServerOwner = interaction.guild?.ownerId === interaction.user.id;
      if (!isFounder && !isServerOwner) return interaction.editReply("This command is restricted to **Founder & Principal** or the Discord server owner.");
    } else {
      const accessError = commandAccessError(interaction);
      if (accessError) return interaction.editReply(accessError);
    }
  } catch (accessCheckError) {
    console.error("Stonehaven command access check failed:", accessCheckError);
    return interaction.editReply("The bot encountered an error checking your server permissions. Please try again; the error has been logged.");
  }
  try {
    if (interaction.commandName === "stonehaven-activity-log") {
      const subject=interaction.options.getUser("member",true), minutes=interaction.options.getInteger("minutes",true);
      const activity=interaction.options.getString("activity",true), details=interaction.options.getString("details",true).trim();
      const channel=interaction.options.getChannel("log_channel",true);
      if(!channel.isTextBased?.()||typeof channel.send!=="function") return interaction.editReply("Choose a text channel for staff activity logs.");
      if(!details) return interaction.editReply("Activity details cannot be empty.");
      const recordId="ACT-"+Date.now().toString(36).toUpperCase();
      const embed=new EmbedBuilder().setColor(0xC9A45C).setTitle("⏱️ STONEHAVEN • STAFF ACTIVITY LOG").setDescription(details.slice(0,3000))
        .addFields({name:"Record ID",value:recordId,inline:true},{name:"Member",value:subject.tag+" ("+subject.id+")"},{name:"Minutes",value:String(minutes),inline:true},{name:"Activity",value:activity,inline:true},{name:"Recorded by",value:interaction.user.tag+" ("+interaction.user.id+")"}).setTimestamp();
      const post=await channel.send({embeds:[embed],allowedMentions:{parse:[]}});
      return interaction.editReply("Recorded **"+minutes+" minutes** for "+subject.tag+". "+post.url);
    }
    if (interaction.commandName === "stonehaven-activity-summary") {
      const subject=interaction.options.getUser("member",true), channel=interaction.options.getChannel("log_channel",true);
      if(!channel.isTextBased?.()||!channel.messages?.fetch) return interaction.editReply("Choose a text channel containing staff activity logs.");
      const messages=await channel.messages.fetch({limit:100});
      const cutoff=Date.now()-7*24*60*60*1000;
      const records=[...messages.values()].filter(m=>m.author.id===client.user.id&&m.createdTimestamp>=cutoff&&m.embeds.some(e=>e.title?.includes("STAFF ACTIVITY LOG")&&e.fields?.some(f=>f.name==="Member"&&f.value.includes("("+subject.id+")"))));
      const total=records.reduce((sum,m)=>sum+(Number(m.embeds[0].fields.find(f=>f.name==="Minutes")?.value)||0),0);
      const breakdown={};
      for(const m of records){const e=m.embeds[0],kind=e.fields.find(f=>f.name==="Activity")?.value||"Other";breakdown[kind]=(breakdown[kind]||0)+(Number(e.fields.find(f=>f.name==="Minutes")?.value)||0);}
      const detail=Object.entries(breakdown).map(([kind,value])=>kind+": "+value+" min").join("\n")||"No activity recorded.";
      return interaction.editReply("**Seven-day activity summary: "+subject.tag+"**\nTotal recorded: **"+total+" minutes** ("+records.length+" entries)\n\n"+detail+"\n\nSource: "+channel.toString()+" • Latest 100 messages checked. This is a recorded-activity summary, not an automatic quota decision.");
    }

    if (interaction.commandName === "stonehaven-promotion-request") {
      const requestedRank = interaction.options.getString("requested_rank", true).trim();
      const reason = interaction.options.getString("reason", true).trim();
      const evidence = interaction.options.getString("evidence") || "Not provided";
      const reviewChannel = interaction.options.getChannel("review_channel", true);
      if (!ranks.includes(requestedRank)) return interaction.editReply("That is not a recognised Stonehaven rank. Copy the exact rank name from the official rank list.");
      if (["Founder & Principal","Co-Founder & Principal"].includes(requestedRank)) return interaction.editReply("Founder and Co-Founder positions cannot be requested through the promotion system.");
      if (!reviewChannel.isTextBased?.() || typeof reviewChannel.send !== "function") return interaction.editReply("Choose a text channel for promotion reviews.");
      const currentRanks = interaction.member.roles.cache.map(role => ({name:role.name,index:ranks.indexOf(role.name)})).filter(x=>x.index>=0).sort((a,b)=>b.index-a.index);
      const current = currentRanks[0];
      const targetIndex = ranks.indexOf(requestedRank);
      if (current && targetIndex <= current.index) return interaction.editReply("You must request a rank higher than your current Stonehaven rank.");
      if (!current && targetIndex < 1) return interaction.editReply("Your requested rank is not eligible for this process.");
      const requestId = "PR-" + Date.now().toString(36).toUpperCase();
      const embed = new EmbedBuilder().setColor(0xC9A45C).setTitle("📈 STONEHAVEN • PROMOTION REQUEST")
        .setDescription(reason.slice(0,3500))
        .addFields(
          {name:"Request ID",value:requestId,inline:true},
          {name:"Applicant",value:interaction.user.tag+" ("+interaction.user.id+")"},
          {name:"Current rank",value:current?.name || "No recognised rank"},
          {name:"Requested rank",value:requestedRank},
          {name:"Evidence",value:evidence.slice(0,1024)},
          {name:"Review status",value:"Pending leadership review"}
        ).setFooter({text:"STONEHAVEN • PROMOTION REVIEW • Approval is not guaranteed"}).setTimestamp();
      const controls = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId("stonehaven_promotion_approve:"+interaction.user.id+":"+encodeURIComponent(requestedRank)+":"+requestId).setLabel("Approve promotion").setStyle(ButtonStyle.Success),
        new ButtonBuilder().setCustomId("stonehaven_promotion_reject:"+interaction.user.id+":"+encodeURIComponent(requestedRank)+":"+requestId).setLabel("Reject request").setStyle(ButtonStyle.Danger)
      );
      const post=await reviewChannel.send({embeds:[embed],components:[controls],allowedMentions:{parse:[]}});
      const log=interaction.guild.channels.cache.find(ch=>ch.name==="promotion-logs"&&ch.isTextBased());
      if(log) await log.send({content:"Promotion request **"+requestId+"** submitted by "+interaction.user.toString()+" for **"+requestedRank+"**. Review: "+post.url,allowedMentions:{parse:[]}});
      return interaction.editReply("Your promotion request **"+requestId+"** has been submitted for leadership review. "+post.url);
    }

    if (interaction.commandName === "stonehaven-dept-appoint") {
      const targetUser = interaction.options.getUser("member", true);
      const code = interaction.options.getString("department", true);
      const position = interaction.options.getString("position", true);
      const action = interaction.options.getString("action", true);
      const departmentServers = {
        PSA: "admin", FA: "admin", "I&I": "intelligence",
        CR: "headquarters", EAT: "headquarters", FC: "headquarters",
        "C&M": "headquarters", SSD: "standards", ST: "sales"
      };
      const currentServer = serverNames[interaction.guild.name];
      if (currentServer !== departmentServers[code]) {
        const expected = choices.find(([key]) => key === departmentServers[code])?.[1] || "the relevant department server";
        return interaction.editReply("This appointment must be managed in **" + expected + "**.");
      }
      const target = await interaction.guild.members.fetch(targetUser.id).catch(() => null);
      if (!target) return interaction.editReply("That member is not in this server.");
      if (target.id === interaction.guild.ownerId) return interaction.editReply("The Discord server owner cannot be changed by this command.");
      const roleName = code + " " + position;
      const role = interaction.guild.roles.cache.find(r => r.name === roleName);
      if (!role) return interaction.editReply("The role **" + roleName + "** does not exist. Run /stonehaven-setup-roles for this server first.");
      if (!role.editable || !target.manageable) return interaction.editReply("I cannot manage that role or member. Check the bot's role hierarchy.");
      if (action === "appoint") {
        const otherDepartmentRoles = target.roles.cache.filter(r =>
          r.name.startsWith(code + " ") &&
          /^(Director|Co-Director|Deputy Director|Assistant Director|Department Executive|Senior Department Staff|Department Staff|Junior Department Staff|Department Trainee|Department Member)$/.test(r.name.slice(code.length + 1)) &&
          r.id !== role.id
        );
        if (otherDepartmentRoles.size) await target.roles.remove([...otherDepartmentRoles.keys()], "Stonehaven department appointment updated");
        if (!target.roles.cache.has(role.id)) await target.roles.add(role, "Stonehaven department appointment by " + interaction.user.tag);
        return interaction.editReply("Appointed **" + target.user.tag + "** as **" + roleName + "**. Their Roblox group rank was not changed.");
      }
      if (!target.roles.cache.has(role.id)) return interaction.editReply(target.user.tag + " does not hold **" + roleName + "**.");
      await target.roles.remove(role, "Stonehaven department appointment removed by " + interaction.user.tag);
      return interaction.editReply("Removed **" + roleName + "** from **" + target.user.tag + "**. Their Roblox group rank was not changed.");
    }

    if (interaction.commandName === "moderation-case") {
      const user = interaction.options.getUser("member", true);
      if (user.id === interaction.user.id || user.id === client.user.id) return interaction.editReply("You cannot moderate yourself or the bot.");
      const target = await interaction.guild.members.fetch(user.id).catch(() => null);
      if (!target) return interaction.editReply("That member is not currently in this server.");
      if (target.id === interaction.guild.ownerId || target.roles.highest.position >= interaction.member.roles.highest.position) return interaction.editReply("You cannot moderate the server owner or a member with an equal or higher role.");
      const action = interaction.options.getString("action", true), reason = interaction.options.getString("reason", true);
      const channel = interaction.options.getChannel("record_channel", true);
      if (!channel.isTextBased?.() || typeof channel.send !== "function") return interaction.editReply("Choose a text channel for restricted moderation records.");
      let duration = "Not applicable";
      if (action === "Timeout") {
        const raw = interaction.options.getString("duration"), m = raw && raw.match(/^(\d+)(m|h|d)$/i);
        if (!m) return interaction.editReply("For a timeout, provide a duration such as 30m, 2h or 3d.");
        const n = Number(m[1]), unit = m[2].toLowerCase(), ms = n * (unit === "m" ? 60000 : unit === "h" ? 3600000 : 86400000);
        if (!Number.isSafeInteger(ms) || ms < 60000 || ms > 28 * 86400000) return interaction.editReply("Timeouts must be between 1 minute and 28 days.");
        duration = raw; await target.timeout(ms, reason.slice(0, 480));
      } else if (action === "Ban") { await interaction.guild.members.ban(user.id, { reason: reason.slice(0, 480) }); }
      const caseId = "SH-" + Date.now().toString(36).toUpperCase();
      const embed = new EmbedBuilder().setColor(0xC9A45C).setTitle("⚖️ STONEHAVEN • MODERATION CASE").setDescription(reason.slice(0, 4000))
        .addFields({name:"Case ID",value:caseId,inline:true},{name:"Action",value:action,inline:true},{name:"Subject",value:user.tag+" ("+user.id+")"},{name:"Issued by",value:interaction.user.tag+" ("+interaction.user.id+")",inline:true},{name:"Duration",value:duration,inline:true},{name:"Evidence",value:(interaction.options.getString("evidence")||"Not provided").slice(0,1024)},{name:"Status",value:action==="Ban"?"Banned":action==="Timeout"?"Timed out":"Recorded"})
        .setFooter({text:"Restricted • Facility Administration • Official Disciplinary Record"}).setTimestamp();
      await channel.send({embeds:[embed],allowedMentions:{parse:[]}});
      try { await user.send({embeds:[new EmbedBuilder().setColor(0xC9A45C).setTitle("Stonehaven moderation notice").setDescription("A moderation action has been issued in Stonehaven Correctional Facility.").addFields({name:"Action",value:action,inline:true},{name:"Reason",value:reason.slice(0,1024)},{name:"Case ID",value:caseId,inline:true}).setFooter({text:"Contact Facility Administration through the official appeals process."})]}); } catch (_) {}
      return interaction.editReply("Recorded "+action+" for "+user.tag+". Case reference: "+caseId+". Record: "+channel.toString()+".");
    }
    if (interaction.commandName === "moderation-appeal") {
      if (serverNames[normalizeServerName(interaction.guild.name)] !== "main") return interaction.editReply("Appeals can only be submitted in Stonehaven Main.");
      const caseId = interaction.options.getString("case_id", true).trim().slice(0, 80);
      const reason = interaction.options.getString("reason", true).trim();
      const evidence = interaction.options.getString("evidence") || "Not provided";
      if (reason.length < 20) return interaction.editReply("Please provide at least 20 characters explaining why the case should be reviewed.");
      const channel = interaction.guild.channels.cache.find(ch => ch.name === "moderation-appeals" && ch.isTextBased() && typeof ch.send === "function");
      if (!channel) return interaction.editReply("The #moderation-appeals channel was not found. Please contact Stonehaven staff.");
      const appealId = "SCF-APL-" + Date.now().toString(36).toUpperCase();
      const embed = new EmbedBuilder().setColor(0xC9A45C).setTitle("⚖️ Stonehaven Moderation Appeal")
        .setDescription(reason.slice(0, 4000))
        .addFields({ name: "Appeal ID", value: appealId, inline: true }, { name: "Case ID", value: caseId, inline: true },
          { name: "Appellant", value: interaction.user.tag + " (" + interaction.user.id + ")" },
          { name: "Evidence / context", value: evidence.slice(0, 1024) }, { name: "Review status", value: "Pending" })
        .setFooter({ text: "Confidential • Facility Administration review" }).setTimestamp();
      const components = [new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId("stonehaven_appeal_accept:" + interaction.user.id + ":" + appealId).setLabel("Uphold Appeal").setStyle(ButtonStyle.Success),
        new ButtonBuilder().setCustomId("stonehaven_appeal_deny:" + interaction.user.id + ":" + appealId).setLabel("Reject Appeal").setStyle(ButtonStyle.Danger)
      )];
      await channel.send({ embeds: [embed], components, allowedMentions: { parse: [] } });
      return interaction.editReply("Your appeal **" + appealId + "** has been submitted privately for review. Submission does not automatically remove or change the moderation action.");
    }
    if (interaction.commandName === "moderation-search") {
      const user = interaction.options.getUser("member", true), channel = interaction.options.getChannel("record_channel", true);
      if (!channel.isTextBased?.() || !channel.messages?.fetch) return interaction.editReply("Choose a text channel containing moderation records.");
      const messages = await channel.messages.fetch({limit:100});
      const found = messages.filter(m => m.author.id === client.user.id && m.embeds.some(e => e.title?.includes("MODERATION CASE") && e.fields?.some(x => x.name === "Subject" && x.value.includes(user.id))));
      if (!found.size) return interaction.editReply("No records for "+user.tag+" were found in the latest 100 messages of "+channel.toString()+".");
      const lines = [...found.values()].slice(0,10).map(m => { const e=m.embeds[0], get=n=>e.fields?.find(x=>x.name===n)?.value||"—"; return "**"+get("Case ID")+"** — "+get("Action")+" — <t:"+Math.floor(m.createdTimestamp/1000)+":d>\n"+(e.description||"").slice(0,180); });
      return interaction.editReply("**Moderation records for "+user.tag+"**\n\n"+lines.join("\n\n"));
    }
    if (interaction.commandName === "stonehaven-session-host") {
      const channel=interaction.options.getChannel("channel",true);
      if (!channel.isTextBased?.() || typeof channel.send!=="function") return interaction.editReply("Choose a text session-announcements channel.");
      const type=interaction.options.getString("type",true), title=interaction.options.getString("title",true), date=interaction.options.getString("date_time",true), location=interaction.options.getString("location",true), details=interaction.options.getString("details",true), audience=interaction.options.getRole("audience"), cohost=interaction.options.getUser("cohost");
      const capacity=interaction.options.getInteger("capacity");
      const embed=new EmbedBuilder().setColor(0xC9A45C).setTitle("🏛️ "+title.slice(0,240)).setDescription(details.slice(0,4000)).addFields({name:"Session type",value:type,inline:true},{name:"Date & time",value:date,inline:true},{name:"Location",value:location},{name:"Host",value:interaction.user.tag,inline:true},{name:"Co-host",value:cohost?cohost.tag:"Not assigned",inline:true},{name:"Status",value:"Scheduled",inline:true},{name:"Capacity",value:capacity?String(capacity):"Unlimited",inline:true},{name:"Sign-ups",value:"No sign-ups yet."}).setFooter({text:"STONEHAVEN • OFFICIAL SESSION • Use this message ID to update or close"}).setTimestamp();
      const content=[audience?audience.toString():"",cohost?"Co-host: "+cohost.toString():""].filter(Boolean).join(" ");
      const post=await channel.send({content:content||undefined,embeds:[embed],allowedMentions:{roles:audience?[audience.id]:[],users:cohost?[cohost.id]:[]}});
      return interaction.editReply("Session scheduled. Message ID: **"+post.id+"**. Announcement: "+post.url);
    }
    if (interaction.commandName === "stonehaven-session-signup") {
      const channel=interaction.options.getChannel("channel",true), id=interaction.options.getString("message_id",true), action=interaction.options.getString("action",true), member=interaction.options.getUser("member",true);
      if (!channel.isTextBased?.() || !channel.messages?.fetch) return interaction.editReply("Choose the text channel containing the session post.");
      const post=await channel.messages.fetch(id).catch(()=>null);
      if (!post || post.author.id!==client.user.id || !post.embeds[0]?.footer?.text?.includes("OFFICIAL SESSION")) return interaction.editReply("No Stonehaven official session was found with that message ID.");
      const old=post.embeds[0], fields=(old.fields||[]).map(x=>({name:x.name,value:x.value,inline:x.inline}));
      const status=fields.find(x=>x.name==="Status")?.value;
      if (status && status!=="Scheduled") return interaction.editReply("This session is closed.");
      const host=fields.find(x=>x.name==="Host")?.value||"";
      const isHost=host.includes(interaction.user.id)||host.includes(interaction.user.tag);
      const isSessionAdmin=fields.some(x=>x.name.startsWith("Session Admin • ")&&x.value.includes(interaction.user.id));
      if (!isHost && !isSessionAdmin && !memberHasRank(interaction.member,"Commander")) return interaction.editReply("Only this session's host, assigned session admins, or Commander+ may manage attendees.");
      const signupField=fields.find(x=>x.name==="Sign-ups")||{name:"Sign-ups",value:"",inline:false};
      const ids=[...signupField.value.matchAll(/<@!?(\\d+)>/g)].map(m=>m[1]);
      const capacity=Number(fields.find(x=>x.name==="Capacity")?.value||0);
      if (action==="Join") {
        if(ids.includes(member.id)) return interaction.editReply(member.tag+" is already on this session's attendee list.");
        if(capacity && ids.length>=capacity) return interaction.editReply("This session is full.");
        if(ids.length>=25) return interaction.editReply("The attendee list is full.");
        ids.push(member.id);
      } else {
        if(!ids.includes(member.id)) return interaction.editReply(member.tag+" is not on this session's attendee list.");
        ids.splice(ids.indexOf(member.id),1);
      }
      signupField.value=ids.length?ids.map(uid=>"<@"+uid+">").join("\n"):"No attendees yet.";
      if(!fields.some(x=>x.name==="Sign-ups")) fields.push(signupField); else fields[fields.findIndex(x=>x.name==="Sign-ups")]=signupField;
      await post.edit({embeds:[EmbedBuilder.from(old).setFields(fields).setTimestamp()]});
      return interaction.editReply(action==="Join"?"Added "+member.tag+" to the session attendee list.":"Removed "+member.tag+" from the session attendee list.");
    }

    if (interaction.commandName === "stonehaven-session-staff") {
      const channel=interaction.options.getChannel("channel",true), id=interaction.options.getString("message_id",true), assistant=interaction.options.getUser("assistant",true), action=interaction.options.getString("action",true), staffType=interaction.options.getString("staff_type",true);
      if (!channel.isTextBased?.() || !channel.messages?.fetch) return interaction.editReply("Choose the text channel containing the session post.");
      const post=await channel.messages.fetch(id).catch(()=>null);
      if (!post || post.author.id!==client.user.id || !post.embeds[0]?.footer?.text?.includes("OFFICIAL SESSION")) return interaction.editReply("No Stonehaven official session was found with that message ID.");
      const old=post.embeds[0], fields=(old.fields||[]).map(x=>({name:x.name,value:x.value,inline:x.inline}));
      const host=fields.find(x=>x.name==="Host")?.value||"";
      if (!host.includes(interaction.user.id) && !host.includes(interaction.user.tag) && !memberHasRank(interaction.member,"Commander")) return interaction.editReply("Only the session host or Commander+ may appoint session staff.");
      const key=staffType+" • "+assistant.id, existing=fields.find(x=>x.name===key);
      if(action==="Assign"&&!existing) fields.push({name:key,value:assistant.toString(),inline:true});
      if(action==="Remove"&&existing) fields.splice(fields.indexOf(existing),1);
      await post.edit({embeds:[EmbedBuilder.from(old).setFields(fields).setTimestamp()]});
      return interaction.editReply(action==="Assign"?staffType+" assigned.":staffType+" removed if previously assigned.");
    }

    if (["stonehaven-session-phase","stonehaven-session-attendance","stonehaven-session-result","stonehaven-session-roster"].includes(interaction.commandName)) {
      const channel=interaction.options.getChannel("channel",true), id=interaction.options.getString("message_id",true);
      if (!channel.isTextBased?.() || !channel.messages?.fetch) return interaction.editReply("Choose the text channel containing the official session post.");
      const post=await channel.messages.fetch(id).catch(()=>null);
      if (!post || post.author.id!==client.user.id || !post.embeds[0]?.footer?.text?.includes("OFFICIAL SESSION")) return interaction.editReply("No Stonehaven official session was found with that message ID.");
      const old=post.embeds[0], fields=(old.fields||[]).map(x=>({name:x.name,value:x.value,inline:x.inline}));
      if (interaction.commandName==="stonehaven-session-attendance") {
        const host=fields.find(x=>x.name==="Host")?.value||"";
        const isHost=host.includes(interaction.user.id)||host.includes(interaction.user.tag);
        const isSessionAdmin=fields.some(x=>x.name.startsWith("Session Admin • ")&&x.value.includes(interaction.user.id));
        if (!isHost && !isSessionAdmin && !memberHasRank(interaction.member,"Commander")) return interaction.editReply("Only this session's host, assigned session admins, or Commander+ may manage attendance.");
      }
      const put=(name,value)=>{const x=fields.find(y=>y.name===name);if(x)x.value=value;else fields.push({name,value,inline:false});};
      if (interaction.commandName==="stonehaven-session-phase") {
        const phase=interaction.options.getString("phase",true), notes=interaction.options.getString("notes");
        put("Current phase",phase+(notes?"\n"+notes:"")); put("Phase updated by",interaction.user.tag);
        await post.edit({embeds:[EmbedBuilder.from(old).setFields(fields).setTimestamp()]});
        return interaction.editReply("Session phase updated to **"+phase+"**: "+post.url);
      }
      if (interaction.commandName==="stonehaven-session-attendance" || interaction.commandName==="stonehaven-session-result") {
        const member=interaction.options.getUser("member",true);
        if (interaction.commandName==="stonehaven-session-attendance") {
          const status=interaction.options.getString("status",true);
          put("Attendance • "+member.id,member.toString()+" — **"+status+"**");
          await post.edit({embeds:[EmbedBuilder.from(old).setFields(fields).setTimestamp()]});
          return interaction.editReply("Recorded **"+status+"** attendance for "+member.tag+".");
        }
        const result=interaction.options.getString("result",true), notes=interaction.options.getString("notes");
        put("Result • "+member.id,member.toString()+" — **"+result+"**"+(notes?"\n"+notes:""));
        await post.edit({embeds:[EmbedBuilder.from(old).setFields(fields).setTimestamp()]});
        return interaction.editReply("Recorded **"+result+"** for "+member.tag+".");
      }
      const records=fields.filter(x=>x.name.startsWith("Attendance • ")||x.name.startsWith("Result • "));
      const phase=fields.find(x=>x.name==="Current phase");
      return interaction.editReply("**Session roster**"+(phase?"\nCurrent phase: **"+phase.value+"**":"")+(records.length?"\n\n"+records.map(x=>"**"+x.name.split(" • ")[0]+"** — "+x.value).join("\n"):"\n\nNo attendance or results have been recorded yet.")+"\n\n"+post.url);
    }
    if (interaction.commandName === "stonehaven-session-update" || interaction.commandName === "stonehaven-session-end") {
      const channel=interaction.options.getChannel("channel",true), id=interaction.options.getString("message_id",true);
      if (!channel.isTextBased?.() || !channel.messages?.fetch) return interaction.editReply("Choose the text channel containing the session post.");
      const post=await channel.messages.fetch(id).catch(()=>null);
      if (!post || post.author.id!==client.user.id || !post.embeds[0]?.footer?.text?.includes("OFFICIAL SESSION")) return interaction.editReply("No Stonehaven session announcement was found with that message ID.");
      const old=post.embeds[0], fields=(old.fields||[]).map(x=>({name:x.name,value:x.value,inline:x.inline})), set=(n,v)=>{const x=fields.find(y=>y.name===n);if(x)x.value=v;else fields.push({name:n,value:v,inline:false});};
      let description=old.description||"";
      if (interaction.commandName === "stonehaven-session-update") {
        const date=interaction.options.getString("date_time"), location=interaction.options.getString("location"), details=interaction.options.getString("details");
        if (!date&&!location&&!details) return interaction.editReply("Provide at least one field to update.");
        if(date)set("Date & time",date); if(location)set("Location",location); if(details)description=details; set("Last updated by",interaction.user.tag);
      } else { const result=interaction.options.getString("result",true); set("Status",result); set("Outcome / notes",interaction.options.getString("notes")||(result==="Cancelled"?"Cancelled.":"Session concluded.")); set("Closed by",interaction.user.tag); }
      await post.edit({embeds:[EmbedBuilder.from(old).setDescription(description).setFields(fields).setTimestamp()]});
      return interaction.editReply("Session announcement updated: "+post.url);
    }
    if (interaction.commandName === "stonehaven-send-invitation") {
      const target = interaction.options.getUser("member", true);
      const type = interaction.options.getString("type", true);
      const invitations = {
        combined: `# 🏛️ STONEHAVEN CORRECTIONAL FACILITY
## **OFFICIAL LEADERSHIP INVITATION**

**A NEW ERA OF LEADERSHIP BEGINS.**

Stonehaven Correctional Facility welcomes dedicated, professional and ambitious individuals to join our growing organisation.

### **⚜️ WHAT WE LOOK FOR**
- **Leadership:** The ability to guide and support others.
- **Professionalism:** Maintaining high standards.
- **Integrity:** Acting honestly and responsibly.
- **Commitment:** Contributing to our organisation.

### **🏢 OUR FIVE OFFICIAL SERVERS**
**1. Main Community**
[**JOIN MAIN SERVER**](https://discord.gg/tzextqXRpS)

**2. Administration — FA & PSA**
[**JOIN ADMINISTRATION**](https://discord.gg/TsNjccFvjk)

**3. Intelligence & Investigations**
[**JOIN INTELLIGENCE**](https://discord.gg/rFe6KJPAq3)

**4. Department Headquarters**
[**JOIN HEADQUARTERS**](https://discord.gg/EWbuNkEuHa)

**5. Staff Standards Department**
[**JOIN STAFF STANDARDS**](https://discord.gg/5jTx9TEEVz)

### **⚜️ YOUR OPPORTUNITY**
> Become part of an organisation built on discipline, professionalism, integrity and leadership. Help shape the future of Stonehaven.

**EXCELLENCE • INTEGRITY • DISCIPLINE • LEADERSHIP**

**STONEHAVEN CORRECTIONAL FACILITY**`,
        main: `# 🏛️ STONEHAVEN CORRECTIONAL FACILITY
## **OFFICIAL COMMUNITY SERVER**

**WELCOME TO STONEHAVEN!**

Join our growing correctional roleplay community.

### **WHAT TO EXPECT**
- **Community:** Meet other members.
- **Announcements:** Stay up to date.
- **Roleplay:** Participate in facility activities.
- **Opportunities:** Explore future staff positions.

### **JOIN OUR COMMUNITY**
[**CLICK HERE TO JOIN STONEHAVEN**](https://discord.gg/tzextqXRpS)

**YOUR JOURNEY STARTS HERE.**
**EXCELLENCE • INTEGRITY • DISCIPLINE**`,
        administration: `# ⚜️ STONEHAVEN ADMINISTRATION
## **OFFICIAL ADMINISTRATION RECRUITMENT**

**HELP LEAD. SUPPORT. DEVELOP.**

Stonehaven Administration oversees important internal operations and personnel matters.

### **OUR DEPARTMENTS**
**Facility Administration (FA)**
Administrative operations and organisational oversight.

**Personnel Support Agency (PSA)**
Personnel support and internal staffing matters.

### **OUR EXPECTATIONS**
- Professionalism.
- Organisation.
- Confidentiality.
- Accountability.
- Dedication.

### **JOIN ADMINISTRATION**
[**CLICK HERE TO JOIN**](https://discord.gg/TsNjccFvjk)

**PROFESSIONALISM • ORGANISATION • ACCOUNTABILITY**`,
        intelligence: `# 🔎 STONEHAVEN INTELLIGENCE
## **INTELLIGENCE & INVESTIGATIONS**

**INFORMATION. INTEGRITY. INVESTIGATION.**

The Intelligence & Investigations Department (I&I) supports organisational security, investigations and internal intelligence operations.

### **WHAT WE LOOK FOR**
- Discretion and confidentiality.
- Strong judgement.
- Attention to detail.
- Professional conduct.
- Integrity and impartiality.

### **JOIN INTELLIGENCE**
[**CLICK HERE TO JOIN**](https://discord.gg/rFe6KJPAq3)

**DISCRETION • INTEGRITY • INTELLIGENCE**`,
        headquarters: `# 🏢 STONEHAVEN DEPARTMENT HEADQUARTERS
## **OFFICIAL DEPARTMENT OPERATIONS**

**COORDINATE. LEAD. INNOVATE.**

Department Headquarters brings together key departments responsible for coordinating and developing Stonehaven.

### **OUR DEPARTMENTS**
**Community Relations (CR)**
Community engagement and relationships.

**Events & Activities Team (EAT)**
Events and community activities.

**Facility Command (FC)**
Facility leadership and operational coordination.

**Communications & Media (C&M)**
Communications, media and publicity.

### **JOIN HEADQUARTERS**
[**CLICK HERE TO JOIN**](https://discord.gg/EWbuNkEuHa)

**COORDINATION • DEVELOPMENT • LEADERSHIP**`,
        standards: `# ⚖️ STONEHAVEN STAFF STANDARDS
## **STAFF STANDARDS DEPARTMENT**

**UPHOLD THE STANDARD. PROTECT THE INTEGRITY.**

The Staff Standards Department (SSD) promotes professional conduct, accountability and organisational standards throughout Stonehaven.

### **OUR EXPECTATIONS**
- Impartiality and fairness.
- Professionalism.
- Confidentiality.
- Integrity.
- Attention to detail.

### **JOIN STAFF STANDARDS**
[**CLICK HERE TO JOIN**](https://discord.gg/5jTx9TEEVz)

**INTEGRITY • ACCOUNTABILITY • STANDARDS**`,
        partnerships: `# 🤝 STONEHAVEN CORRECTIONAL FACILITY
## **OFFICIAL PARTNERSHIP INVITATION**

**LET'S BUILD SOMETHING GREAT TOGETHER.**

Stonehaven Correctional Facility welcomes partnership enquiries from established Roblox communities, organisations and Discord servers.

### **WHAT WE VALUE**
- Active and established communities.
- Mutual respect.
- Professional communication.
- Fair cooperation.
- Long-term collaboration.

### **WHY PARTNER WITH STONEHAVEN?**
> Build connections, support one another and create opportunities for both communities to grow.

### **INTERESTED IN PARTNERING?**
Join our official Main Server and contact our team to discuss a potential partnership.

[**JOIN STONEHAVEN MAIN SERVER**](https://discord.gg/tzextqXRpS)

**PARTNERSHIP • COOPERATION • COMMUNITY • GROWTH**`
      };
      const message = invitations[type];
      if (!message) throw new Error("Unknown invitation type.");
      try {
        await target.send({ content: message, allowedMentions: { parse: [] } });
        return interaction.editReply(`Successfully sent the **${invitationTypes.find(([value]) => value === type)?.[1]}** invitation to **${target.tag}** by DM.`);
      } catch (error) {
        if (error.code === 50007) return interaction.editReply(`I couldn't DM **${target.tag}** because their direct messages are closed or they do not accept messages from this server.`);
        throw error;
      }
    }


    if (interaction.commandName === "stonehaven-staff-record") {
      const subject = interaction.options.getUser("member", true);
      const type = interaction.options.getString("record_type", true);
      const details = interaction.options.getString("details", true).trim();
      const channel = interaction.options.getChannel("record_channel", true);
      const evidence = interaction.options.getString("evidence");
      if (!channel.isTextBased?.() || typeof channel.send !== "function") return interaction.editReply("Choose a text channel for confidential staff records.");
      if (!details) return interaction.editReply("Staff record details cannot be empty.");
      const recordId = "STF-" + Date.now().toString(36).toUpperCase();
      const embed = new EmbedBuilder().setColor(type === "Formal Warning" ? 0xED4245 : 0xC9A45C)
        .setTitle("📁 STONEHAVEN • STAFF RECORD")
        .setDescription(details.slice(0, 4000))
        .addFields(
          { name: "Record ID", value: recordId, inline: true },
          { name: "Record type", value: type, inline: true },
          { name: "Staff member", value: subject.tag + " (" + subject.id + ")" },
          { name: "Recorded by", value: interaction.user.tag + " (" + interaction.user.id + ")" },
          { name: "Evidence", value: (evidence || "Not provided").slice(0, 1024) }
        )
        .setFooter({ text: "CONFIDENTIAL • STONEHAVEN PERSONNEL RECORD" })
        .setTimestamp();
      const post = await channel.send({ embeds: [embed], allowedMentions: { parse: [] } });
      return interaction.editReply("Staff record **" + recordId + "** saved for **" + subject.tag + "** in " + channel.toString() + ". [Open record](" + post.url + ")");
    }
    if (interaction.commandName === "stonehaven-staff-history") {
      const subject = interaction.options.getUser("member", true);
      const channel = interaction.options.getChannel("record_channel", true);
      if (!channel.isTextBased?.() || !channel.messages?.fetch) return interaction.editReply("Choose a text channel containing staff records.");
      const messages = await channel.messages.fetch({ limit: 100 });
      const found = messages.filter(message => message.author.id === client.user.id && message.embeds.some(embed => embed.title?.includes("STAFF RECORD") && embed.fields?.some(field => field.name === "Staff member" && field.value.includes(subject.id))));
      if (!found.size) return interaction.editReply("No staff records for **" + subject.tag + "** were found in the latest 100 messages of " + channel.toString() + ".");
      const lines = [...found.values()].slice(0, 10).map(message => {
        const embed = message.embeds[0];
        const get = name => embed.fields?.find(field => field.name === name)?.value || "—";
        return "**" + get("Record ID") + "** — " + get("Record type") + " — <t:" + Math.floor(message.createdTimestamp / 1000) + ":d>\\n" + (embed.description || "").slice(0, 220) + "\\n" + message.url;
      });
      return interaction.editReply("**Staff history for " + subject.tag + "**\\n\\n" + lines.join("\\n\\n"));
    }

    const formCommands = ["stonehaven-bgc-submit", "stonehaven-announce", "stonehaven-event", "stonehaven-staff-report", "stonehaven-dept-application", "stonehaven-partnership", "investigation-case-create", "stonehaven-log-entry"];
    if (formCommands.includes(interaction.commandName)) {
      const channel = interaction.options.getChannel("channel", true);
      if (!channel.isTextBased?.() || typeof channel.send !== "function") {
        return interaction.editReply("Please select a text channel where the bot can send messages.");
      }
      const field = (name, value, inline = false) => ({ name, value: (value && typeof value.toString === "function" ? value.toString() : String(value || "Not provided")).slice(0, 1024), inline });
      const embed = new EmbedBuilder().setColor(0xC9A45C).setTimestamp().setFooter({ text: "STONEHAVEN • OFFICIAL RECORD" });
      let messageContent = "";
      const role = ["stonehaven-announce", "stonehaven-event"].includes(interaction.commandName) ? interaction.options.getRole("audience") : null;
      if (interaction.commandName === "stonehaven-bgc-submit") {
        if (!/(bgc|background-check)/i.test(channel.name)) return interaction.editReply("Choose a restricted #bgc-review or #background-check-review channel.");
        const dept = interaction.options.getString("department", true);
        const history = interaction.options.getString("community_history", true).trim();
        const discipline = interaction.options.getString("disciplinary_history", true).trim();
        if (!history || !discipline) return interaction.editReply("Complete both fields.");
        const id = "SCF-BGC-" + Date.now().toString(36).toUpperCase();
        embed.setTitle("🔒 CONFIDENTIAL • BACKGROUND CHECK")
          .setDescription("Stonehaven community screening only. Statements are unverified until reviewed. Do not submit real-world criminal records, addresses, government identifiers, medical information or other sensitive personal data.")
          .addFields(field("BGC reference",id),field("Applicant",interaction.user),field("Department",dept),
            field("Stonehaven community history",history),field("Stonehaven disciplinary history",discipline),field("Review status","Pending"));
        const prefix = "stonehaven_bgc_decide:"+interaction.user.id+":"+dept+":"+id+":";
        const row = new ActionRowBuilder().addComponents(
          new ButtonBuilder().setCustomId(prefix+"approve").setLabel("Approve").setStyle(ButtonStyle.Success),
          new ButtonBuilder().setCustomId(prefix+"reject").setLabel("Reject").setStyle(ButtonStyle.Danger),
          new ButtonBuilder().setCustomId(prefix+"more").setLabel("Request more information").setStyle(ButtonStyle.Secondary));
        await channel.send({embeds:[embed],components:[row],allowedMentions:{parse:[]}});
        return interaction.editReply("BGC **"+id+"** submitted to "+dept+" department leadership.");
      }
      if (interaction.commandName === "stonehaven-log-entry") {
        const subject = interaction.options.getUser("member");
        embed.setTitle("🗂️ " + interaction.options.getString("title", true).slice(0, 240))
          .setDescription(interaction.options.getString("details", true).slice(0, 4000))
          .addFields(
            field("Record type", interaction.options.getString("category", true)),
            field("Recorded by", interaction.user),
            field("Member involved", subject || "Not specified"),
            field("Reference", interaction.options.getString("reference") || "Not provided"),
            field("Evidence", interaction.options.getString("evidence") || "Not provided"),
            field("Recorded at", new Date().toISOString())
          );
      } else if (interaction.commandName === "stonehaven-announce") {
        const title = interaction.options.getString("title", true);
        const details = interaction.options.getString("details", true);
        embed.setTitle("📢 " + title.slice(0, 240)).setDescription(details.slice(0, 4000))
          .addFields(field("Issued by", interaction.user), field("Effective", interaction.options.getString("effective") || "Immediately / To be confirmed"))
          .addFields(field("Required action", interaction.options.getString("action") || "No action specified"));
        if (role) embed.addFields(field("Audience", role));
        if (role) messageContent += role.toString() + " ";
        if (interaction.options.getBoolean("ping_here")) messageContent += "@here";
      } else if (interaction.commandName === "stonehaven-event") {
        const eventName = interaction.options.getString("event", true);
        const date = interaction.options.getString("date_time", true);
        embed.setTitle("📅 " + eventName.slice(0, 240))
          .setDescription(interaction.options.getString("details", true).slice(0, 4000))
          .addFields(field("Date & time", date), field("Location", interaction.options.getString("location") || "To be confirmed"))
          .addFields(field("Host", interaction.user), field("Audience", role || "As announced"));
        if (role) messageContent += role.toString() + " ";
        if (interaction.options.getBoolean("ping_here")) messageContent += "@here";
      } else if (interaction.commandName === "stonehaven-staff-report") {
        const subject = interaction.options.getUser("subject", true);
        embed.setTitle("🛡️ Staff Incident Report")
          .setDescription(interaction.options.getString("incident", true).slice(0, 4000))
          .addFields(field("Subject", subject), field("Reported by", interaction.user), field("Department", interaction.options.getString("department") || "Not specified"), field("Evidence", interaction.options.getString("evidence") || "No evidence attached"), field("Status", "Pending review"));
      } else if (interaction.commandName === "stonehaven-dept-application") {
        const applicant = interaction.options.getUser("applicant", true);
        embed.setTitle("📋 Department Application")
          .addFields(field("Applicant", applicant), field("Department", interaction.options.getString("department", true)), field("Motivation", interaction.options.getString("motivation", true)), field("Experience", interaction.options.getString("experience", true)), field("Skills", interaction.options.getString("skills", true)), field("Scenario response", interaction.options.getString("scenario") || "Not provided"), field("Review status", "Pending"));
      } else if (interaction.commandName === "stonehaven-partnership") {
        const invite = interaction.options.getString("invite", true);
        if (!/^https?:\/\//i.test(invite)) return interaction.editReply("The invite must be a valid https:// or http:// URL.");
        embed.setTitle("🤝 Partnership Proposal")
          .addFields(field("Organisation", interaction.options.getString("organisation", true)), field("Representative", interaction.options.getUser("representative", true)), field("Invite", invite), field("Approximate members", interaction.options.getString("members") || "Not provided"), field("Proposal", interaction.options.getString("proposal", true)), field("Status", "Pending review"));
      } else if (interaction.commandName === "investigation-case-create") {
        const subject = interaction.options.getUser("subject", true);
        embed.setTitle("🔎 CONFIDENTIAL • I&I CASE FILE")
          .setDescription(interaction.options.getString("summary", true).slice(0, 4000))
          .addFields(field("Case reference", interaction.options.getString("case_id", true)), field("Subject", subject), field("Case officer", interaction.user), field("Evidence", interaction.options.getString("evidence") || "No evidence attached"), field("Status", "Open • Pending assessment"));
      }
      let components = [];
      if (interaction.commandName === "stonehaven-staff-report") {
        const subject = interaction.options.getUser("subject", true);
        const reportId = "SCF-INC-" + Date.now().toString(36).toUpperCase();
        embed.addFields(field("Report ID", reportId), field("Review status", "Pending"));
        components = [new ActionRowBuilder().addComponents(
          new ButtonBuilder().setCustomId("stonehaven_staff_report_approve:" + subject.id + ":" + reportId).setLabel("Close as Substantiated").setStyle(ButtonStyle.Success),
          new ButtonBuilder().setCustomId("stonehaven_staff_report_reject:" + subject.id + ":" + reportId).setLabel("Close as Unsubstantiated").setStyle(ButtonStyle.Secondary)
        )];
      }
      if (interaction.commandName === "stonehaven-dept-application") {
        const applicant = interaction.options.getUser("applicant", true);
        const department = interaction.options.getString("department", true);
        const applicationId = "SCF-APP-" + Date.now().toString(36).toUpperCase();
        embed.addFields(field("Application ID", applicationId), field("Submitted by", interaction.user), field("Review status", "Pending"));
        components = [new ActionRowBuilder().addComponents(
          new ButtonBuilder().setCustomId("stonehaven_application_approve:" + applicant.id + ":" + encodeURIComponent(department) + ":" + applicationId).setLabel("Approve Application").setStyle(ButtonStyle.Success),
          new ButtonBuilder().setCustomId("stonehaven_application_reject:" + applicant.id + ":" + encodeURIComponent(department) + ":" + applicationId).setLabel("Reject Application").setStyle(ButtonStyle.Danger)
        )];
      }
      await channel.send({ content: messageContent.trim() || undefined, embeds: [embed], components, allowedMentions: { parse: interaction.options.getBoolean("ping_here") ? ["here"] : [], roles: role ? [role.id] : [] } });
      return interaction.editReply("Published the completed " + interaction.commandName.replace("stonehaven-", "").replaceAll("-", " ") + " in " + channel.toString() + ".");
    }

    if (interaction.commandName === "stonehaven-publish-formats") {
      const topicFor = name => {
        const n = name.toLowerCase();
        if (n.includes("welcome")) return "Welcome to Stonehaven. Start here, read the rules and explore the official resources.";
        if (n.includes("rules")) return "Official Stonehaven regulations. All members are expected to read and follow these rules.";
        if (n.includes("announcement") || n.includes("notice") || n.includes("updates")) return "Official announcements and important updates from authorised Stonehaven personnel.";
        if (n.includes("application") || n.includes("recruitment")) return "Applications and recruitment information. Submit complete and truthful responses.";
        if (n.includes("report") || n.includes("complaint") || n.includes("referral")) return "Submit reports with clear details and relevant evidence. Do not share confidential information publicly.";
        if (n.includes("investigation") || n.includes("case") || n.includes("evidence")) return "Restricted casework and evidence handling. Access and disclosure are limited to authorised personnel.";
        if (n.includes("partnership")) return "Partnership enquiries, coordination and official community relationships.";
        if (n.includes("staff") || n.includes("personnel") || n.includes("conduct") || n.includes("standards")) return "Staff resources, personnel matters and professional standards. Follow all applicable confidentiality requirements.";
        if (n.includes("event") || n.includes("shift") || n.includes("training")) return "Stonehaven events, shifts, training schedules and activity information.";
        if (n.includes("department") || n.includes("director") || n.includes("leadership")) return "Department coordination, leadership communications and official departmental resources.";
        if (n.includes("support") || n.includes("help") || n.includes("ticket")) return "Get assistance with Stonehaven-related questions and support requests.";
        if (n.includes("general") || n.includes("chat") || n.includes("lounge")) return "Community discussion. Keep conversations respectful, relevant and appropriate.";
        if (n.includes("log") || n.includes("record") || n.includes("archive")) return "Official records. Entries must be accurate, relevant and handled according to access permissions.";
        return "Official Stonehaven channel. Use this space only for its designated purpose and follow server regulations.";
      };
      const sharedRules = `# 📜 STONEHAVEN COMMUNITY REGULATIONS
**Please read these rules carefully.**

1. **Respect:** Treat all members fairly. Harassment, discrimination and targeted abuse are prohibited.
2. **Professionalism:** Keep language and conduct appropriate.
3. **Relevance:** Use channels for their intended purpose.
4. **Confidentiality:** Do not disclose restricted staff, personnel, intelligence or case information.
5. **Staff Instructions:** Follow reasonable instructions from authorised personnel.
6. **Platform Rules:** Follow Discord's Terms of Service and Community Guidelines.

**ENFORCEMENT**
Violations may result in warnings, restrictions, removal or further disciplinary action.

*Stonehaven Management • Official Regulations*`;
      const announcement = `# 📢 OFFICIAL ANNOUNCEMENT
@here
**AUDIENCE:** <@&ROLE_ID> (replace with the relevant role mention)

**SUBJECT:** [Announcement title]

[Insert the announcement and relevant details here.]

**Effective Date:** <t:UNIX_TIMESTAMP:F>
**Issued By:** <@USER_ID>

> Please read this announcement carefully. Questions should be directed to <#CHANNEL_ID>.

*Stonehaven Management • Official Communication*`;
      const staffReport = `# 📑 STAFF REPORT
**Reported Individual:** <@USER_ID>
**Reporting Individual:** <@REPORTER_ID>
**Date:** <t:UNIX_TIMESTAMP:F>
**Department:** [Department]

**INCIDENT DETAILS**
[Provide a factual description.]

**EVIDENCE**
[Attach or reference relevant evidence.]

**ACTION REQUESTED**
[Requested action.]

**STATUS:** Pending Review

*Stonehaven • Internal Personnel Record*`;
      const application = `# 📋 DEPARTMENT APPLICATION
**Applicant:** <@USER_ID>
**Desired Department:** [Department]

**1. Why would you like to join?**
[Response]

**2. What relevant experience do you have?**
[Response]

**3. What skills can you contribute?**
[Response]

**4. Why should you be selected?**
[Response]

**STATUS:** Pending Review

*Stonehaven • Department Recruitment*`;
      const investigation = `# 🔎 CONFIDENTIAL INVESTIGATION REPORT
**CASE REFERENCE:** [Case ID]
**SUBJECT:** [Subject]
**LEAD INVESTIGATOR:** [Username]
**DATE OPENED:** [Date]

**ALLEGATIONS**
[Details.]

**FINDINGS**
[Findings.]

**EVIDENCE**
[Evidence references.]

**CONCLUSION**
[Conclusion.]

**STATUS:** Open / Under Review / Closed

> CONFIDENTIAL — For authorised personnel only.

*Stonehaven Intelligence • Restricted Record*`;
      const partnership = `# 🤝 PARTNERSHIP ENQUIRY
**Organisation:** [Community / organisation name]
**Representative:** <@USER_ID>
**Invite Link:** [Permanent invite link]
**Member Count:** [Approximate count]

**ABOUT YOUR COMMUNITY**
[Brief description.]

**PROPOSED PARTNERSHIP**
[Explain the proposed collaboration.]

**CONTACT DETAILS**
[Preferred contact method.]

**STATUS:** Pending Review

*Stonehaven • Community Relations*`;
      const event = `# 📅 EVENT / SESSION ANNOUNCEMENT
@here
**EVENT AUDIENCE:** <@&ROLE_ID>

**Event:** [Event name]
**Date:** <t:UNIX_TIMESTAMP:F>
**Countdown:** <t:UNIX_TIMESTAMP:R>
**Location:** [Discord channel <#CHANNEL_ID> / Roblox experience]
**Host:** <@USER_ID>

**DETAILS**
[Explain the event, requirements and how to attend.]

**REMINDER:** Please react with ✅ to confirm attendance.

*Stonehaven Management • Events & Activities*`;
      const perServer = {
        main: [
          ["welcome", "welcome", `# 🏛️ WELCOME TO STONEHAVEN
**Stonehaven Correctional Facility**

Welcome to our official community! Please read **#server-rules**, visit **#how-to-join**, and explore the facility information and department directory.

We are glad to have you with us.

*EXCELLENCE • INTEGRITY • DISCIPLINE • LEADERSHIP*`],
          ["server-rules", "rules", sharedRules],
          ["announcements", "announcements", announcement],
          ["department-applications", "applications", application],
          ["staff-guide", "staff-guide", `# 🛡️ STAFF INFORMATION
All staff are expected to act professionally, follow Stonehaven regulations, respect the chain of command and protect confidential information.

Use the appropriate official channels for staff matters, reports, activity records and departmental requests.

*Stonehaven Management*`],
          ["event-announcements", "events", event]
        ],
        admin: [
          ["welcome", "welcome", `# ⚖️ WELCOME TO STONEHAVEN ADMINISTRATION
This server supports **Facility Administration (FA)** and the **Personnel Support Agency (PSA)**.

Maintain professionalism, confidentiality and accountability. Access to each department's resources is permission-controlled.

*Stonehaven Administration*`],
          ["server-rules", "rules", sharedRules],
          ["admin-announcements", "announcements", announcement],
          ["applications", "applications", application],
          ["staff-reports", "staff-reports", staffReport],
          ["appeals", "appeals", `# ⚖️ APPEAL SUBMISSION
**Individual:** [Username]
**Original Decision:** [Warning / Restriction / Suspension / Other]
**Date of Decision:** [Date]

**REASON FOR APPEAL**
[Explain why the decision should be reviewed.]

**SUPPORTING INFORMATION**
[Evidence or additional context.]

**STATUS:** Pending Review

*Stonehaven Administration • Personnel Matter*`]
        ],
        intelligence: [
          ["welcome", "welcome", `# 🔎 INTELLIGENCE & INVESTIGATIONS
**CONFIDENTIAL — RESTRICTED ACCESS**

This department handles intelligence, investigations, evidence review and internal security matters. Protect all restricted information and follow authorised case procedures.

*Stonehaven Intelligence*`],
          ["server-rules", "rules", sharedRules],
          ["command-announcements", "announcements", announcement],
          ["investigation-requests", "investigation", investigation],
          ["evidence-submissions", "evidence", `# 📁 EVIDENCE SUBMISSION
**CASE REFERENCE:** [Case ID]
**Submitted By:** [Username]
**Date:** [Date]
**Evidence Description:** [Description]
**Source / Context:** [Details]
**Attachment or Reference:** [Evidence]

**HANDLING NOTES**
[Chain-of-custody or relevant context.]

*CONFIDENTIAL — Authorised Intelligence Personnel Only*`]
        ],
        headquarters: [
          ["welcome", "welcome", `# 🏢 WELCOME TO DEPARTMENT HEADQUARTERS
This server coordinates **Community Relations (CR)**, **Events & Activities Team (EAT)**, **Facility Command (FC)** and **Communications & Media (C&M)**.

Use the appropriate departmental channels and maintain professional standards.

*Stonehaven Department Headquarters*`],
          ["server-rules", "rules", sharedRules],
          ["department-announcements", "announcements", announcement],
          ["partnerships", "partnerships", partnership],
          ["event-planning", "events", event],
          ["department-requests", "department-requests", `# 🏢 DEPARTMENT REQUEST
**Requesting Department:** [Department]
**Submitted By:** [Username]
**Date:** [Date]

**REQUEST**
[Describe what is needed.]

**RATIONALE**
[Explain why it is required.]

**DEADLINE:** [Date / None]
**STATUS:** Pending Review

*Stonehaven Department Headquarters*`]
        ],
        standards: [
          ["welcome", "welcome", `# 🛡️ STAFF STANDARDS DEPARTMENT
**CONFIDENTIAL — RESTRICTED ACCESS**

The Staff Standards Department promotes professional conduct, accountability, impartiality and organisational standards.

All reviews and records must be handled fairly and confidentially.

*Stonehaven Staff Standards Department*`],
          ["server-rules", "rules", sharedRules],
          ["ssd-announcements", "announcements", announcement],
          ["conduct-reports", "staff-reports", staffReport],
          ["review-requests", "investigation", investigation],
          ["case-register", "case-register", `# ⚖️ STAFF STANDARDS CASE REGISTER
**CASE REFERENCE:** [Case ID]
**SUBJECT:** [Username]
**CASE OFFICER:** [Username]
**DATE OPENED:** [Date]
**CATEGORY:** [Conduct / Compliance / Standards]

**SUMMARY**
[Brief factual summary.]

**STATUS:** Open / Under Review / Closed
**ACCESS:** Authorised SSD personnel only.

*Staff Standards Department • Confidential Record*`]
        ]
      };
      const officialGuilds = new Map(choices.map(([key, name]) => [name, key]));
      let topicsUpdated = 0, messagesSent = 0, alreadyPublished = 0, missingChannels = 0, failed = 0;
      for (const guild of client.guilds.cache.values()) {
        const key = officialGuilds.get(guild.name);
        if (!key) continue;
        await guild.channels.fetch();
        for (const channel of guild.channels.cache.values()) {
          if (!channel.isTextBased?.() || typeof channel.setTopic !== "function") continue;
          try {
            const topic = topicFor(channel.name);
            if (channel.topic !== topic) { await channel.setTopic(topic, "Publish Stonehaven channel descriptions"); topicsUpdated++; }
          } catch (error) { failed++; console.error("Topic update failed:", guild.name, channel.name, error); }
        }
        for (const [channelName, marker, content] of perServer[key]) {
          const channel = guild.channels.cache.find(c => c.name === channelName && c.isTextBased?.() && typeof c.send === "function");
          if (!channel) { missingChannels++; continue; }
          try {
            const recent = await channel.messages.fetch({ limit: 20 });
            if (recent.some(message => message.author.id === client.user.id && message.content.includes(`STONEHAVEN_FORMAT:${marker}`))) {
              alreadyPublished++;
              continue;
            }
            const styled = new EmbedBuilder()
              .setColor(0xC9A45C)
              .setDescription(content)
              .setFooter({ text: "STONEHAVEN • OFFICIAL COMMUNICATION" })
              .setTimestamp();
            await channel.send({
              content: content.includes("@here") ? "@here" : "",
              embeds: [styled],
              allowedMentions: { parse: [] }
            });
            await channel.send({
              content: "||STONEHAVEN_FORMAT:" + marker + "||",
              allowedMentions: { parse: [] }
            });
            messagesSent++;
          } catch (error) { failed++; console.error("Format publish failed:", guild.name, channelName, error); }
        }
      }
      return interaction.editReply(`Stonehaven format publishing finished across all five servers. Updated ${topicsUpdated} channel topics; posted ${messagesSent} formatted messages; ${alreadyPublished} were already published; ${missingChannels} target channels were not found; ${failed} operations failed. Run again safely if any channels were temporarily unavailable.`);
    }

    if (interaction.commandName === "stonehaven-founder-reset-server") {
      if (!interaction.options.getBoolean("confirm", true)) return interaction.editReply("Cancelled. No channels or roles were deleted.");
      const guild = interaction.guild;
      const allChannels = await guild.channels.fetch();
      const channelList = [...allChannels.values()].filter(Boolean).sort((a, b) => Number(a.type === 4) - Number(b.type === 4));
      let channelsDeleted = 0;
      let channelsFailed = 0;
      for (const channel of channelList) {
        try { await channel.delete("Founder-only Stonehaven server reset"); channelsDeleted++; }
        catch (error) { channelsFailed++; console.error("Channel deletion failed:", channel.name, error); }
      }

      await guild.roles.fetch();
      const rolesToDelete = guild.roles.cache.filter(role =>
        role.id !== guild.id && !role.managed && role.editable
      );
      let rolesDeleted = 0;
      let rolesFailed = 0;
      for (const role of rolesToDelete.values()) {
        try { await role.delete("Founder-only Stonehaven server reset"); rolesDeleted++; }
        catch (error) { rolesFailed++; console.error("Role deletion failed:", role.name, error); }
      }
      return interaction.editReply(
        `Founder reset finished in **${guild.name}**. Deleted ${channelsDeleted} channels/categories and ${rolesDeleted} roles. ` +
        `Skipped/failed: ${channelsFailed} channels and ${rolesFailed} roles. Discord's @everyone role and managed/integration roles cannot be deleted; roles above the bot are not manageable.`
      );
    }

    if (interaction.commandName === "stonehaven-channel-permissions") {
      const key = interaction.options.getString("server", true);
      const expectedName = choices.find(([value]) => value === key)?.[1];
      if (interaction.guild.name !== expectedName) throw new Error(`Run this in **${expectedName}** and select the matching server.`);
      const guild = interaction.guild;
      await guild.roles.fetch();
      await guild.channels.fetch();
      const me = await guild.members.fetchMe();
      const rankRoles = ranks.map(name => guild.roles.cache.find(role => role.name === name)).filter(Boolean);
      const seniorRankNames = ranks.slice(ranks.indexOf("Deputy Facility Director"));
      const seniorRoles = seniorRankNames.map(name => guild.roles.cache.find(role => role.name === name)).filter(Boolean);
      const botOverwrite = { id: me.id, allow: ["ViewChannel","ReadMessageHistory","SendMessages","ManageChannels","ManageRoles","Connect","Speak"] };
      const deptCodes = key === "main" ? ["PSA","I&I","FA","CR","EAT","FC","SSD","C&M"] :
        key === "admin" ? ["PSA","FA"] :
        key === "intelligence" ? ["I&I"] :
        key === "headquarters" ? ["CR","EAT","FC","C&M"] : key === "sales" ? ["ST"] : ["SSD"];
      const deptRoles = Object.fromEntries(deptCodes.map(code => [code,
        guild.roles.cache.filter(role => role.name.startsWith(code + " ")).map(role => role)
      ]));
      const allDeptRoles = [...new Map(Object.values(deptRoles).flat().map(role => [role.id, role])).values()];
      const roleOverwrites = (roles, allow, deny = []) => roles.map(role => ({
        id: role.id, ...(allow.length ? { allow } : {}), ...(deny.length ? { deny } : {})
      }));
      const rankAllow = ["ViewChannel","ReadMessageHistory","SendMessages","Connect","Speak"];
      const rankReadOnly = ["ViewChannel","ReadMessageHistory"];
      const deptAllow = ["ViewChannel","ReadMessageHistory","SendMessages","Connect","Speak"];
      const seniorReadOnly = ["ViewChannel","ReadMessageHistory"];
      const rules = {
        main: {
          "━━ INFORMATION": { everyone: "read", ranks: "read" },
          "━━ IMPORTANT ANNOUNCEMENTS": { everyone: "read", ranks: "read", senior: "write" },
          "━━ COMMUNITY": { everyone: "write" },
          "━━ SUPPORT & ASSISTANCE": { everyone: "write" },
          "━━ FACILITY OPERATIONS": { everyone: "read", ranks: "write" },
          "━━ SHIFTS & TRAINING": { everyone: "read", ranks: "write" },
          "━━ EVENTS & ACTIVITIES": { everyone: "read", ranks: "write" },
          "━━ MEDIA & PUBLIC RELATIONS": { everyone: "read", ranks: "write" },
          "━━ STAFF INFORMATION": { ranks: "read" },
          "━━ STAFF COMMUNICATIONS": { ranks: "write" },
          "━━ MANAGEMENT": { senior: "write" },
          "━━ VOICE CHANNELS": { everyone: "write", ranks: "write" },
          "━━ SERVER RECORDS": { everyone: "read" },
          "━━ STAFF & RANK LOGS": { senior: "write" },
          "━━ COMMUNITY & SECURITY LOGS": { senior: "write" },
          "━━ DEPARTMENT INFORMATION": { everyone: "read", departments: "read" }
        },
        admin: {
          "━━ INFORMATION": { everyone: "read", ranks: "read" },
          "━━ ADMINISTRATION ANNOUNCEMENTS": { ranks: "read", senior: "write" },
          "━━ PERSONNEL SUPPORT AGENCY": { departments: "write", only: "PSA", senior: "read" },
          "━━ FACILITY ADMINISTRATION": { departments: "write", only: "FA", senior: "read" },
          "━━ RECRUITMENT & APPLICATIONS": { ranks: "read", senior: "write" },
          "━━ STAFF OPERATIONS": { ranks: "write" },
          "━━ LEADERSHIP": { senior: "write", departments: "read" },
          "━━ RECORDS & VOICE": { senior: "write" },
          "━━ PERSONNEL & RANK LOGS": { senior: "write" },
          "━━ APPLICATION & DISCIPLINARY LOGS": { senior: "write" },
          "━━ SYSTEM & ACCESS LOGS": { senior: "write" }
        },
        intelligence: {
          "━━ INTELLIGENCE INFORMATION": { departments: "read", only: "I&I" },
          "━━ COMMAND": { departments: "write", only: "I&I", senior: "read" },
          "━━ INTELLIGENCE OPERATIONS": { departments: "write", only: "I&I" },
          "━━ INVESTIGATIONS": { departments: "write", only: "I&I" },
          "━━ EVIDENCE MANAGEMENT": { departments: "write", only: "I&I" },
          "━━ PERSONNEL": { departments: "write", only: "I&I" },
          "━━ TRAINING": { departments: "write", only: "I&I" },
          "━━ RECORDS & VOICE": { departments: "write", only: "I&I", senior: "read" }
        },
        headquarters: {
          "━━ HEADQUARTERS INFORMATION": { departments: "read" },
          "━━ DEPARTMENT LEADERSHIP": { departments: "write", senior: "read" },
          "━━ COMMUNITY RELATIONS": { departments: "write", only: "CR" },
          "━━ EVENTS & ACTIVITIES TEAM": { departments: "write", only: "EAT" },
          "━━ FACILITY COMMAND": { departments: "write", only: "FC" },
          "━━ COMMUNICATIONS & MEDIA": { departments: "write", only: "C&M" },
          "━━ SHARED OPERATIONS": { departments: "write" },
          "━━ VOICE CHANNELS": { departments: "write" }
        },
        standards: {
          "━━ STANDARDS INFORMATION": { departments: "read", only: "SSD" },
          "━━ SSD LEADERSHIP": { departments: "write", only: "SSD", senior: "read" },
          "━━ STAFF CONDUCT": { departments: "write", only: "SSD" },
          "━━ INVESTIGATIONS": { departments: "write", only: "SSD" },
          "━━ COMPLIANCE": { departments: "write", only: "SSD" },
          "━━ PERSONNEL STANDARDS": { departments: "write", only: "SSD" },
          "━━ RECORDS": { departments: "write", only: "SSD", senior: "read" },
          "━━ VOICE CHANNELS": { departments: "write", only: "SSD" }
        },
        sales: Object.fromEntries((channelGroups.sales || []).map(([category]) => [category, { departments: "write", only: "ST", senior: "read" }]))
      };
      const categoryRules = rules[key] || {};
      let categoriesConfigured = 0;
      let channelsConfigured = 0;
      const missingCategories = [];
      const unknownCategories = [];
      for (const category of guild.channels.cache.filter(ch => ch.type === 4).values()) {
        const rule = categoryRules[category.name];
        if (!rule) {
          unknownCategories.push(category.name);
          continue;
        }
        const everyoneAllow = rule.everyone === "write" ? rankAllow :
          rule.everyone === "read" ? rankReadOnly : [];
        const overwrites = [{
          id: guild.id,
          ...(everyoneAllow.length ? { allow: everyoneAllow } : { deny: ["ViewChannel"] })
        }];
        const rolePermissionMap = new Map();
        const addRolePermissions = (roles, permissions) => {
          for (const role of roles) {
            const existing = rolePermissionMap.get(role.id) || new Set();
            for (const permission of permissions) existing.add(permission);
            rolePermissionMap.set(role.id, existing);
          }
        };
        if (rule.ranks === "read") addRolePermissions(rankRoles, rankReadOnly);
        if (rule.ranks === "write") addRolePermissions(rankRoles, rankAllow);
        if (rule.senior === "read") addRolePermissions(seniorRoles, seniorReadOnly);
        if (rule.senior === "write") addRolePermissions(seniorRoles, rankAllow);
        if (rule.departments) {
          const selectedCodes = rule.only ? [rule.only] : deptCodes;
          const selectedRoles = selectedCodes.flatMap(code => deptRoles[code] || []);
          addRolePermissions(selectedRoles, rule.departments === "read" ? rankReadOnly : deptAllow);
        }
        if (key === "main" && rule.departments === "read") addRolePermissions(allDeptRoles, rankReadOnly);
        for (const [roleId, permissions] of rolePermissionMap) {
          overwrites.push({ id: roleId, allow: [...permissions] });
        }
        overwrites.push(botOverwrite);
        await category.permissionOverwrites.set(overwrites, "Apply Stonehaven Discord-role channel permissions");
        categoriesConfigured++;
        // Remove per-channel overrides so each channel inherits its category policy.
        for (const channel of guild.channels.cache.filter(ch => ch.parentId === category.id).values()) {
          await channel.permissionOverwrites.set([], "Inherit Stonehaven category permissions");
          channelsConfigured++;
        }
      }
      for (const [categoryName] of (channelGroups[key] || []).map(group => [group[0]])) {
        if (!guild.channels.cache.some(ch => ch.type === 4 && ch.name === categoryName)) missingCategories.push(categoryName);
      }
      let reply = `Applied Discord-role permissions in **${expectedName}**: ${categoriesConfigured} categories and ${channelsConfigured} child channels now inherit those settings.`;
      if (missingCategories.length) reply += ` Missing categories: ${missingCategories.join(", ")}.`;
      if (unknownCategories.length) reply += ` Unrecognised categories were left unchanged: ${unknownCategories.join(", ")}.`;
      reply += " The server owner retains Discord's built-in owner access. No Administrator permission was granted.";
      return interaction.editReply(reply);
    }

    if (interaction.commandName === "stonehaven-admin-access") {
      if (serverNames[interaction.guild?.name] !== "admin") {
        throw new Error("Use this command only in Stonehaven Administration.");
      }
      const guild = interaction.guild;
      await guild.roles.fetch();
      await guild.channels.fetch();

      const seniorRankNames = ranks.slice(ranks.indexOf("Deputy Facility Director"));
      const seniorRoles = seniorRankNames.map(name => guild.roles.cache.find(role => role.name === name)).filter(Boolean);
      const botMember = await guild.members.fetchMe();
      const basePermissions = {
        ViewChannel: true,
        ReadMessageHistory: true,
        SendMessages: true,
        Connect: true,
        Speak: true
      };
      const hiddenPermissions = { ViewChannel: false };
      const adminCategories = [
        { category: "━━ PERSONNEL SUPPORT AGENCY", code: "PSA" },
        { category: "━━ FACILITY ADMINISTRATION", code: "FA" }
      ];
      let configured = 0;
      const missing = [];

      for (const item of adminCategories) {
        const category = guild.channels.cache.find(channel => channel.type === 4 && channel.name === item.category);
        if (!category) {
          missing.push(item.category);
          continue;
        }
        const deptRoles = rolesFor("admin")
          .filter(name => name.startsWith(item.code + " "))
          .map(name => guild.roles.cache.find(role => role.name === name))
          .filter(Boolean);
        const overwrites = [
          { id: guild.id, deny: ["ViewChannel"] },
          ...deptRoles.map(role => ({ id: role.id, allow: Object.keys(basePermissions) })),
          ...seniorRoles.map(role => ({ id: role.id, allow: Object.keys(basePermissions) })),
          { id: botMember.id, allow: ["ViewChannel", "ReadMessageHistory", "SendMessages", "ManageChannels", "ManageRoles", "Connect", "Speak"] }
        ];
        await category.permissionOverwrites.set(overwrites, `Configure private ${item.code} department access`);
        configured++;
      }

      const leadership = guild.channels.cache.find(channel => channel.type === 4 && channel.name === "━━ LEADERSHIP");
      if (leadership) {
        const leadershipMap = [
          { name: "psa-leadership", code: "PSA" },
          { name: "fa-leadership", code: "FA" }
        ];
        for (const item of leadershipMap) {
          const channel = guild.channels.cache.find(ch => ch.parentId === leadership.id && ch.name === item.name);
          if (!channel) continue;
          const deptRoles = rolesFor("admin")
            .filter(name => name.startsWith(item.code + " "))
            .map(name => guild.roles.cache.find(role => role.name === name))
            .filter(Boolean);
          const overwrites = [
            { id: guild.id, deny: ["ViewChannel"] },
            ...deptRoles.map(role => ({ id: role.id, allow: Object.keys(basePermissions) })),
            ...seniorRoles.map(role => ({ id: role.id, allow: Object.keys(basePermissions) })),
            { id: botMember.id, allow: ["ViewChannel", "ReadMessageHistory", "SendMessages", "ManageChannels", "ManageRoles", "Connect", "Speak"] }
          ];
          await channel.permissionOverwrites.set(overwrites, `Configure private ${item.code} leadership access`);
          configured++;
        }
      }
      let response = `Configured private access on ${configured} FA/PSA categories and leadership channels. Each department's appointed roles can access its own area; Deputy Facility Director+ roles and the bot retain oversight/access. The Discord server owner always bypasses channel restrictions.`;
      if (missing.length) response += ` Missing categories: ${missing.join(", ")}.`;
      return interaction.editReply(response);
    }

    if (interaction.commandName === "stonehaven-remove-user-roles") {
      if (!interaction.options.getBoolean("confirm", true)) return interaction.editReply("Cancelled. No roles were removed.");
      const target = await interaction.guild.members.fetch(interaction.options.getUser("member", true).id);
      if (!target.manageable) throw new Error("I cannot manage this member. Move the bot's highest role above the member's highest role.");
      const removable = target.roles.cache.filter(role =>
        role.id !== interaction.guild.id && !role.managed && role.editable
      );
      if (!removable.size) return interaction.editReply(`No removable roles were found on ${target.user.tag}. @everyone and managed roles are not removable by the bot.`);
      const roleNames = removable.map(role => role.name);
      await target.roles.remove([...removable.keys()], `All removable roles removed by ${interaction.user.tag}`);
      return interaction.editReply(`Removed **${removable.size}** role(s) from **${target.user.tag}**: ${roleNames.join(", ")}. @everyone and managed/integration roles were left untouched.`);
    }

    if (interaction.commandName === "stonehaven-set-rank") {
      const target = interaction.options.getMember("member");
      const rankName = interaction.options.getString("rank", true);
      if (!target) throw new Error("That member is not in this server.");
      if (!ranks.includes(rankName)) throw new Error("That is not a recognised Stonehaven group rank.");

      const guild = interaction.guild;
      const rankRoles = ranks.map(name => guild.roles.cache.find(role => role.name === name)).filter(Boolean);
      const selectedRole = rankRoles.find(role => role.name === rankName);
      if (!selectedRole) throw new Error(`The "${rankName}" role does not exist. Run /stonehaven-setup-roles first.`);
      if (!selectedRole.editable) throw new Error(`I cannot assign "${rankName}". Move the bot's role above the Stonehaven rank roles.`);
      if (!target.manageable) throw new Error("I cannot manage this member. Move the bot's role above their highest role.");

      const oldRankRoles = rankRoles.filter(role => target.roles.cache.has(role.id) && role.id !== selectedRole.id);
      if (target.roles.cache.has(selectedRole.id) && oldRankRoles.length === 0) {
        return interaction.editReply(`${target.user.tag} already has the ${rankName} role.`);
      }
      if (oldRankRoles.length) await target.roles.remove(oldRankRoles, `Stonehaven group rank updated by ${interaction.user.tag}`);
      if (!target.roles.cache.has(selectedRole.id)) {
        await target.roles.add(selectedRole, `Stonehaven group rank assigned by ${interaction.user.tag}`);
      }
      return interaction.editReply(`Updated ${target.user.tag} to **${rankName}**. Removed ${oldRankRoles.length} previous group-rank role(s). Department appointments and other roles were left unchanged.`);
    }

    if (interaction.commandName === "stonehaven-setup-roles") {
      const key = interaction.options.getString("server", true);
      const names = [...new Set(rolesFor(key))].filter(name => name !== "Bot");
      const guild = interaction.guild;
      let created = 0;
      let skipped = 0;
      const failed = [];
      for (const name of names) {
        if (guild.roles.cache.some(role => role.name === name)) {
          skipped++;
          continue;
        }
        try {
          const isExecutive = ["Founder & Principal", "Co-Founder & Principal", "Chairman of the Board", "Vice Chairman of the Board"].includes(name);
          await guild.roles.create({
            name,
            color: isExecutive ? 0xC9A45C : 0xFFFFFF,
            hoist: false,
            mentionable: false,
            permissions: [],
            reason: "Stonehaven role setup"
          });
          created++;
        } catch (error) {
          failed.push(name);
          console.error(`Could not create role "${name}":`, error);
        }
      }
      let message = `Role setup complete for ${choices.find(([value]) => value === key)?.[1]}. Created ${created} roles; skipped ${skipped} roles that already existed.`;
      if (failed.length) message += ` Failed to create ${failed.length}: ${failed.slice(0, 20).join(", ")}.`;
      message += " Run /stonehaven-order-roles next to arrange the hierarchy.";
      return interaction.editReply(message);
    }

    if (interaction.commandName === "stonehaven-add-log-channels") {
      const key = interaction.options.getString("server", true);
      const groups = (channelGroups[key] || []).filter(([categoryName]) => /LOGS|RECORDS & AUDIT/.test(categoryName));
      if (!groups.length) return interaction.editReply("No dedicated log-channel groups are configured for this server yet.");
      const guild = interaction.guild;

      // Sales Team role set: four access roles plus ten display-only authority titles.
      const salesRoles = [
        { name: "Founder & Principal", color: 0xC9A45C },
        { name: "Co-Founder & Principal", color: 0xC9A45C },
        { name: "Sales Director", color: 0xD4AF37 },
        { name: "Sales Representative", color: 0x5865F2 },
        { name: "Chief Sales Officer", color: 0xB8860B },
        { name: "Deputy Sales Director", color: 0xB8860B },
        { name: "Senior Sales Executive", color: 0xA67C52 },
        { name: "Sales Executive", color: 0xA67C52 },
        { name: "Sales Operations Manager", color: 0x8A6D3B },
        { name: "Senior Sales Manager", color: 0x8A6D3B },
        { name: "Sales Manager", color: 0x8A6D3B },
        { name: "Assistant Sales Manager", color: 0x8A6D3B },
        { name: "Senior Sales Supervisor", color: 0x777777 },
        { name: "Sales Supervisor", color: 0x777777 }
      ];
      progress.roles.total = roleDefinitions.size;
      progress.roles.current = rolesSkipped;
      progress.roles.state = "🔄 Creating missing roles";
      let rolesCreated = 0;
      let rolesSkipped = 0;
      for (const roleData of salesRoles) {
        if (guild.roles.cache.some(role => role.name === roleData.name)) {
          rolesSkipped++;
          continue;
        }
        await guild.roles.create({
          name: roleData.name,
          color: roleData.color,
          hoist: true,
          mentionable: false,
          permissions: [],
          reason: "Stonehaven Sales Team role rebuild"
        });
        rolesCreated++;
        if (rolesCreated % 10 === 0) {
          await interaction.editReply(`Restoring Sales Team roles… ${rolesCreated} created so far.`);
        }
      }

      let categoriesCreated = 0;
      let channelsCreated = 0;
      let skipped = 0;
      for (const group of groups) {
        const [categoryName, ...channelNames] = group;
        let category = guild.channels.cache.find(ch => ch.type === 4 && ch.name === categoryName);
        if (!category) {
          category = await guild.channels.create({ name: categoryName, type: 4, reason: "Stonehaven log channel setup" });
          categoriesCreated++;
        }
        for (const channelName of channelNames) {
          const existing = guild.channels.cache.find(ch => ch.parentId === category.id && ch.name === channelName);
          if (existing) { skipped++; continue; }
          await guild.channels.create({
            name: channelName,
            type: 0,
            parent: category.id,
            reason: "Stonehaven log channel setup"
          });
          channelsCreated++;
        }
      }
      return interaction.editReply(`Log setup complete for ${choices.find(([value]) => value === key)?.[1]}. Created ${categoriesCreated} categories and ${channelsCreated} channels; skipped ${skipped} existing channels. No existing channels were deleted.`);
    }


    if (interaction.commandName === "stonehaven-rebuild-sales") {
      if (interaction.guildId !== "1587583302666027122") {
        return interaction.editReply("This command can only be used in the official Stonehaven Sales Team server.");
      }
      const guild = interaction.guild;

      // Live Discord embed: one progress bar for every rebuild area.
      const progress = {
        roles: { label: "Roles", current: 0, total: 14, state: "⏳ Waiting" },
        categories: { label: "Categories", current: 0, total: (channelGroups.sales || []).length, state: "⏳ Waiting" },
        channels: { label: "Channels", current: 0, total: (channelGroups.sales || []).reduce((sum, group) => sum + Math.max(0, group.length - 1), 0), state: "⏳ Waiting" },
        ticket: { label: "Ticket panel", current: 0, total: 1, state: "⏳ Waiting" },
        catalogue: { label: "Product catalogue", current: 0, total: 1, state: "⏳ Waiting" },
        discounts: { label: "Discount policy", current: 0, total: 1, state: "⏳ Waiting" }
      };
      const bar = (current, total) => {
        const ratio = total > 0 ? Math.max(0, Math.min(1, current / total)) : 1;
        const filled = Math.round(ratio * 10);
        return "▰".repeat(filled) + "▱".repeat(10 - filled);
      };
      const renderProgress = (title = "Stonehaven Sales Team Rebuild") => {
        const lines = Object.values(progress).map(item => {
          const percent = item.total > 0 ? Math.floor(Math.min(1, item.current / item.total) * 100) : 100;
          return `**${item.label}** · ${item.state}\n${bar(item.current, item.total)} ${item.current}/${item.total} (${percent}%)`;
        });
        return new EmbedBuilder().setColor(0xC9A45C).setTitle("🛠️ " + title)
          .setDescription(lines.join("\n\n"))
          .setFooter({ text: "Existing roles, channels and messages are preserved." })
          .setTimestamp();
      };
      const updateProgress = async (key, current, total, state) => {
        progress[key].current = current;
        progress[key].total = total;
        progress[key].state = state;
        await interaction.editReply({ content: "", embeds: [renderProgress()] });
      };
      await interaction.editReply({ content: "", embeds: [renderProgress("Preparing rebuild")] });

      // Safe, non-destructive repair: preserve all existing channels, messages and roles.
      await guild.channels.fetch();
      progress.categories.state = "⏳ Waiting";
      progress.channels.state = "⏳ Waiting";
      await updateProgress("roles", 0, 14, "🔄 Loading role list");
      const fetchedRoles = await guild.roles.fetch();
      const existingRoleNames = new Set([...fetchedRoles.values()].map(role => role.name));
      await updateProgress("roles", 0, 14, `🔄 Found ${existingRoleNames.size} existing roles; checking the 14 Sales Team roles`);

      const salesRoles = [
        { name: "Founder & Principal", color: 0xC9A45C },
        { name: "Co-Founder & Principal", color: 0xC9A45C },
        { name: "Sales Director", color: 0xD4AF37 },
        { name: "Sales Representative", color: 0x5865F2 },
        { name: "Chief Sales Officer", color: 0xB8860B },
        { name: "Deputy Sales Director", color: 0xB8860B },
        { name: "Senior Sales Executive", color: 0xA67C52 },
        { name: "Sales Executive", color: 0xA67C52 },
        { name: "Sales Operations Manager", color: 0x8A6D3B },
        { name: "Senior Sales Manager", color: 0x8A6D3B },
        { name: "Sales Manager", color: 0x8A6D3B },
        { name: "Assistant Sales Manager", color: 0x8A6D3B },
        { name: "Senior Sales Supervisor", color: 0x777777 },
        { name: "Sales Supervisor", color: 0x777777 }
      ];
      // The Sales Team server is intentionally limited to these 14 Discord roles.
      // Roblox rank ladders and department roles are managed elsewhere, not as Discord roles.
      const roleDefinitions = new Map(salesRoles.map(role => [role.name, role]));
      let rolesCreated = 0;
      let rolesSkipped = 0;
      const roleFailures = [];
      const missingRoleDefinitions = [...roleDefinitions.values()].filter(roleData => {
        if (existingRoleNames.has(roleData.name)) {
          rolesSkipped++;
          return false;
        }
        return true;
      });
      // Create roles one at a time and let discord.js manage its own rate-limit queue.
      // Do not race the REST request against a short timer: that does not cancel the
      // queued request and can cause later iterations to pile up behind it.
      let rolesProcessed = rolesSkipped;
      for (let index = 0; index < missingRoleDefinitions.length; index++) {
        const roleData = missingRoleDefinitions[index];
        const roleNumber = rolesProcessed + 1;
        await updateProgress(
          "roles",
          rolesProcessed,
          roleDefinitions.size,
          `🔄 Creating role ${roleNumber}/${roleDefinitions.size}: ${roleData.name}`
        );
        try {
          console.log(`[sales-rebuild] Creating role "${roleData.name}".`);
          const createdRole = await guild.roles.create({
            name: roleData.name,
            color: roleData.color,
            hoist: true,
            mentionable: false,
            permissions: [],
            reason: "Restore missing Stonehaven Sales Team role structure"
          });
          existingRoleNames.add(createdRole.name);
          rolesCreated++;
          rolesProcessed++;
          console.log(`[sales-rebuild] Created role "${createdRole.name}" (${createdRole.id}).`);
        } catch (error) {
          const detail = [
            error?.code ? `code=${error.code}` : null,
            error?.status ? `status=${error.status}` : null,
            error?.message || String(error)
          ].filter(Boolean).join(" | ");
          roleFailures.push(`${roleData.name}: ${detail}`);
          rolesProcessed++;
          console.error(`[sales-rebuild] Failed to create role "${roleData.name}": ${detail}`, error?.stack || error);
          // Stop on rate limits instead of sending more role-create requests.
          if (error?.status === 429 || error?.code === 429) {
            console.warn("[sales-rebuild] Stopping role creation after Discord rate limit.");
            break;
          }
        }
        await updateProgress(
          "roles",
          Math.min(rolesProcessed, roleDefinitions.size),
          roleDefinitions.size,
          roleFailures.length ? `⚠️ ${roleFailures.length} failures` : `🔄 Processed ${rolesProcessed}/${roleDefinitions.size}`
        );
      }
      await updateProgress("roles", roleDefinitions.size - roleFailures.length, roleDefinitions.size, roleFailures.length ? `⚠️ Complete · ${roleFailures.length} failed` : "✅ Complete");

      let categoriesCreated = 0;
      let channelsCreated = 0;
      let skipped = 0;
      for (const group of (channelGroups.sales || [])) {
        const [categoryName, ...channelNames] = group;
        let category = guild.channels.cache.find(ch => ch.type === 4 && ch.name === categoryName);
        if (!category) {
          category = await guild.channels.create({ name: categoryName, type: 4, reason: "Rebuild missing Stonehaven Sales Team channels" });
          categoriesCreated++;
        }
        progress.categories.current++;
        await updateProgress("categories", progress.categories.current, progress.categories.total, "🔄 Creating categories");
        for (const channelName of channelNames) {
          const existing = guild.channels.cache.find(ch => ch.parentId === category.id && ch.name === channelName);
          if (existing) { skipped++; continue; }
          const isVoice = channelName !== channelName.toLowerCase();
          await guild.channels.create({
            name: channelName,
            type: isVoice ? 2 : 0,
            parent: category.id,
            reason: "Rebuild missing Stonehaven Sales Team channels"
          });
          channelsCreated++;
          await updateProgress("channels", channelsCreated + skipped, progress.channels.total, "🔄 Creating channels");
        }
      }

      const ticketChannel = guild.channels.cache.find(ch => ch.name === "open-sales-ticket" && ch.isTextBased());
      if (!ticketChannel) throw new Error("The open-sales-ticket channel could not be found.");

      progress.categories.state = "✅ Complete";
      progress.channels.state = "✅ Complete";
      await interaction.editReply({ content: "", embeds: [renderProgress()] });

      const ticketPanel = new EmbedBuilder().setColor(0xC9A45C).setTitle("🛒 Stonehaven Sales • Open an Order")
        .setDescription("Press **Open Purchase Ticket** to request an item.\n\n• Robux payments only for Roblox ranks, departments and virtual benefits.\n• Payments must use Roblox-native checkout.\n• Staff will provide the correct purchase instructions.\n• Submit your Roblox transaction reference in the ticket.\n• An authorised staff member must manually verify the purchase before your order is marked paid.\n• Never send Robux or money directly to an individual.\n\nExternal USD payments are not accepted for Roblox benefits.")
        .setFooter({text:"STONEHAVEN • SALES & CUSTOMER CARE"});
      const ticketPanelRow = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId("stonehaven_sales_open_ticket").setLabel("Open Purchase Ticket").setEmoji("🛒").setStyle(ButtonStyle.Success));
      const panelMessages = await ticketChannel.messages.fetch({limit:30});
      const existingPanel = panelMessages.find(m => m.author.id === client.user.id && m.embeds.some(e => e.title === "🛒 Stonehaven Sales • Open an Order"));
      if (!existingPanel) await ticketChannel.send({embeds:[ticketPanel],components:[ticketPanelRow],allowedMentions:{parse:[]}});
      await updateProgress("ticket", 1, 1, "✅ Published / already present");

      const catalogue = guild.channels.cache.find(ch => ch.name === "product-catalogue" && ch.isTextBased());
      const discounts = guild.channels.cache.find(ch => ch.name === "offers-and-promotions" && ch.isTextBased());
      if (!catalogue || !discounts) throw new Error("The product-catalogue or offers-and-promotions channel could not be found after channel creation.");

      const pricePosts = [
        new EmbedBuilder().setColor(0xC9A45C).setTitle("🏅 Stonehaven Official Rank Packages").setDescription(
          "**INTERNAL SELLER PRICE LIST**\n**Currency guide: $1 = 100 Robux (R$)**\n\n" +
          "Superintendent (SI) — **$20 / 2,000 R$**\nDeputy Chairperson (DCP) — **$40 / 4,000 R$**\nChairperson (CP) — **$60 / 6,000 R$**\nDeputy Facility Director (DFD) — **$100 / 10,000 R$**\nFacility Director (FD) — **$150 / 15,000 R$**\nCommunity Advisory Council (CAC) — **$200 / 20,000 R$**\nSenior Community Advisory Council (SCAC) — **$250 / 25,000 R$**\nDeputy Commissioner (DC) — **$300 / 30,000 R$**\nCommissioner (COM) — **$350 / 35,000 R$**\nSenior Commissioner (SC) — **$400 / 40,000 R$**\nBoard of Governors (BoG) — **$500 / 50,000 R$**\nAssistant Chief of Staff (ACoS) — **$550 / 55,000 R$**\nDeputy Chief of Staff (DCoS) — **$600 / 60,000 R$**\nChief of Staff (CoS) — **$700 / 70,000 R$**\nDeputy Board Director (DBD) — **$800 / 80,000 R$**\nBoard Director (BD) — **$900 / 90,000 R$**\nBoard of Directors (BoD) — **$1,000 / 100,000 R$**\n\nFounder & Principal, Co-Founder & Principal and Sales Team membership are **not for sale**."
        ).setFooter({text:"Proposed catalogue prices • Rank changes require authorised approval."}),
        new EmbedBuilder().setColor(0xC9A45C).setTitle("🏢 Department Packages & Training").setDescription(
          "**DEPARTMENT PACKAGES**\nCorrectional Relations (CR) — **$100 / 10,000 R$**\nEvents & Activities Team (EAT) — **$105 / 10,500 R$**\nCommunications & Media (C&M) — **$110 / 11,000 R$**\nPersonnel Support Agency (PSA) — **$115 / 11,500 R$**\nFacility Administration (FA) — **$125 / 12,500 R$**\nStaff Standards Department (SSD) — **$135 / 13,500 R$**\nIntelligence & Investigations (I&I) — **$145 / 14,500 R$**\nFacility Command (FC) — **$150 / 15,000 R$**\nSales Team (ST) — **NOT FOR SALE**\n\n" +
          "**TRAINING & CERTIFICATIONS**\nAdvanced High Rank (AHR) — **$50 / 5,000 R$**\nSuper High Rank (SHR) — **$50 / 5,000 R$**\n\nAHR provides advanced leadership, procedures and operational development. SHR is a separate, more comprehensive executive programme with multi-department leadership development, higher-priority promotion reviews, executive meeting eligibility and exclusive SHR sessions. Neither guarantees promotion or appointment."
        ).setFooter({text:"Department appointments and training benefits remain subject to approval."}),
        new EmbedBuilder().setColor(0xC9A45C).setTitle("🎤 Hosting Privileges").setDescription(
          "Priority Host — 7 days: **$5 / 500 R$**\nPriority Host — 30 days: **$15 / 1,500 R$**\nPriority Host — Permanent: **$60 / 6,000 R$**\n\nElite Host — 7 days: **$10 / 1,000 R$**\nElite Host — 30 days: **$30 / 3,000 R$**\nElite Host — Permanent: **$120 / 12,000 R$**\n\nAll hosting privileges are subject to session rules and leadership approval."
        ),
        new EmbedBuilder().setColor(0xC9A45C).setTitle("👔 Uniforms, Equipment & Vehicles").setDescription(
          "**UNIFORMS & APPEARANCE**\nStandard Uniform Design — **$5 / 500 R$**\nSpecialist Uniform Design — **$10 / 1,000 R$**\nFormal Uniform Design — **$15 / 1,500 R$**\nCustom Department Patch — **$5 / 500 R$**\nCustom Nameplate — **$3 / 300 R$**\nUniform Bundle — **$20 / 2,000 R$**\n\n" +
          "**DUTY EQUIPMENT**\nBasic Duty Equipment — **$5 / 500 R$**\nCommunication Equipment — **$8 / 800 R$**\nSecurity Equipment Package — **$15 / 1,500 R$**\nEmergency Response Equipment — **$20 / 2,000 R$**\nSpecialist Equipment Bundle — **$30 / 3,000 R$**\n\n" +
          "**VEHICLES**\nStandard Patrol Vehicle — **$5 / 500 R$**\nTransport Vehicle — **$10 / 1,000 R$**\nSecurity Vehicle — **$15 / 1,500 R$**\nEmergency Response Vehicle — **$20 / 2,000 R$**\nPremium Vehicle Collection — **$35 / 3,500 R$**"
        ),
        new EmbedBuilder().setColor(0xC9A45C).setTitle("🏗️ Facility Services, Executive Cosmetics & Bundles").setDescription(
          "**FACILITY SERVICES**\nPrivate Facility Tour — **$5 / 500 R$**\nPrivate Training Room — **$8 / 800 R$**\nPrivate Event Room — **$10 / 1,000 R$**\nCustom Facility Announcement — **$5 / 500 R$**\nCustom Facility Signage — **$10 / 1,000 R$**\nFacility Branding Package — **$25 / 2,500 R$**\nCustom Facility Interior Package — **$50 / 5,000 R$**\n\n" +
          "**EXECUTIVE COSMETICS**\nExecutive Uniform — **$15 / 1,500 R$**\nExecutive Office Decoration — **$20 / 2,000 R$**\nPersonalised Office Nameplate — **$10 / 1,000 R$**\nExecutive Vehicle Cosmetic — **$20 / 2,000 R$**\nExecutive Appearance Bundle — **$40 / 4,000 R$**\nExecutive Office Design Bundle — **$60 / 6,000 R$**\n\n" +
          "**SPECIAL BUNDLES**\nNewcomer — **$5 / 500 R$**\nSecurity — **$20 / 2,000 R$**\nUniform — **$25 / 2,500 R$**\nVehicle — **$30 / 3,000 R$**\nPremium Staff — **$50 / 5,000 R$**\nExecutive-Themed — **$75 / 7,500 R$**\nUltimate Stonehaven — **$150 / 15,000 R$**"
        ).setFooter({text:"All prices are proposed. Products must exist and be available before being advertised."})
      ];

      const discountPost = new EmbedBuilder().setColor(0xC9A45C).setTitle("🏷️ Stonehaven Special Discounts & Offers")
        .setDescription(
          "**PROPOSED POLICY — NOT ACTIVE UNTIL SALES LEADERSHIP APPROVES AND ANNOUNCES IT.**\n\n" +
          "**1. STANDARD PURCHASE DISCOUNTS**\nMinimum qualifying spend: **$400**. The discount rises by **5 percentage points for each additional $150** spent.\n" +
          "$400–$549 — **15% OFF**\n$550–$699 — **20% OFF**\n$700–$849 — **25% OFF**\n$850–$999 — **30% OFF**\n$1,000–$1,149 — **35% OFF**\n$1,150–$1,299 — **40% OFF**\n$1,300–$1,449 — **45% OFF**\n$1,450–$1,599 — **50% OFF**\n" +
          "The same $150-step progression continues above these tiers. Purchases below $400 receive no standard purchase discount.\n\n" +
          "**2. EXISTING RANK-HOLDER DISCOUNT**\nCustomers who already hold a Stonehaven rank from **Superintendent (SI) through Board of Directors (BoD)** receive **5% OFF eligible rank purchases**. Customers below SI do not qualify. Founder & Principal and Co-Founder & Principal are never purchasable.\n\n" +
          "**3. RANK-PROXIMITY DISCOUNT**\nEligibility starts at **Superintendent (SI)**. The customer's current rank must be verified and compared with the rank being purchased:\n" +
          "1 rank away — **15% OFF**\n2 ranks away — **12% OFF**\n3 ranks away — **10% OFF**\n4–5 ranks away — **7% OFF**\n6–8 ranks away — **5% OFF**\nMore than 8 ranks away — **0%**\n" +
          "Only purchasable target ranks qualify. Rank proximity is based on the approved Stonehaven rank order, not an assumed numerical difference.\n\n" +
          "**4. DISCOUNT APPLICATION & SELLER RULES**\n• Discounts do **not stack**. Apply only the single highest eligible discount to an order.\n• The 5% rank-holder discount and rank-proximity discount apply to eligible rank purchases; standard purchase tiers apply by order total. If more than one applies, use only the highest percentage.\n• Sales Director or higher approval is required before a discount is promised or applied.\n• Verify the customer's current rank and order value.\n• Record the original price, approved discount, final price, approver and order in the sales logs.\n• No unauthorised, transferred or retroactive discounts.\n• Never advertise this policy as active until leadership formally activates it."
        ).setFooter({text:"Internal seller reference • Proposed policy only; leadership activation required."});

      const upsertBotPost = async (channel, title, embeds) => {
        const recent = await channel.messages.fetch({ limit: 50 });
        const existing = recent.find(message => message.author.id === client.user.id && message.embeds.some(embed => embed.title === title));
        if (existing) await existing.edit({ embeds, allowedMentions: { parse: [] } });
        else await channel.send({ embeds, allowedMentions: { parse: [] } });
      };
      await upsertBotPost(catalogue, "🏅 Stonehaven Official Rank Packages", pricePosts);
      await updateProgress("catalogue", 1, 1, "✅ Published / updated");
      await upsertBotPost(discounts, "🏷️ Stonehaven Special Discounts & Offers", [discountPost]);
      await updateProgress("discounts", 1, 1, "✅ Published / updated");

      const failureSummary = roleFailures.length
        ? `\n\n**Roles not created (${roleFailures.length}):**\n${roleFailures.slice(0, 20).map(item => "• " + item).join("\n")}${roleFailures.length > 20 ? `\n…and ${roleFailures.length - 20} more. See Railway logs for the complete list.` : ""}`
        : "";
      const expectedRoles = roleDefinitions.size;
      const detectedExisting = [...existingRoleNames].filter(name => roleDefinitions.has(name));
      const skippedSummary = rolesSkipped
        ? `\nSkipped ${rolesSkipped} roles because Discord returned matching names: ${detectedExisting.slice(0, 20).join(", ")}${detectedExisting.length > 20 ? ", …" : ""}`
        : "";
      return interaction.editReply(
        `Sales Team setup finished. Nothing was deleted. Expected ${expectedRoles} roles; created ${rolesCreated}, skipped ${rolesSkipped}, failed ${roleFailures.length}. Restored ${categoriesCreated} categories and ${channelsCreated} channels; skipped ${skipped} existing channels. Published or updated the ticket panel in <#${ticketChannel.id}>, the catalogue in <#${catalogue.id}> and the discount policy in <#${discounts.id}>.${skippedSummary}${failureSummary}`
      );
    }

    if (interaction.commandName === "stonehaven-setup-channels") {
      const key = interaction.options.getString("server", true);
      const groups = channelGroups[key];
      if (!groups) throw new Error("Unknown server selection.");
      if (!interaction.options.getBoolean("confirm_delete_all", true)) {
        return interaction.editReply("Cancelled. No channels were deleted or created.");
      }
      const guild = interaction.guild;
      const existingChannels = await guild.channels.fetch();
      const channelsToDelete = [...existingChannels.values()].filter(Boolean);
      let deleted = 0;
      // Delete child channels before categories to avoid leaving the old layout behind.
      channelsToDelete.sort((a, b) => Number(a.type === 4) - Number(b.type === 4));
      for (const channel of channelsToDelete) {
        await channel.delete("Stonehaven full channel reset before rebuilding layout");
        deleted++;
      }
      let categoriesCreated = 0;
      let channelsCreated = 0;
      let skipped = 0;
      for (const group of groups) {
        const [categoryName, ...channelNames] = group;
        let category = guild.channels.cache.find(c => c.type === 4 && c.name === categoryName);
        if (!category) {
          category = await guild.channels.create({ name: categoryName, type: 4, reason: "Stonehaven channel setup" });
          categoriesCreated++;
        } else {
          skipped++;
        }
        for (const channelName of channelNames) {
          const isVoice = channelName !== channelName.toLowerCase();
          const existing = guild.channels.cache.find(c => c.parentId === category.id && c.name === channelName);
          if (existing) { skipped++; continue; }
          await guild.channels.create({
            name: channelName,
            type: isVoice ? 2 : 0,
            parent: category.id,
            reason: "Stonehaven channel setup"
          });
          channelsCreated++;
        }
      }
      return interaction.editReply(`Full reset complete for ${choices.find(([value]) => value === key)?.[1]}. Deleted ${deleted} existing channels, then created ${categoriesCreated} categories and ${channelsCreated} channels. Skipped ${skipped} existing items.`);
    }

    if (interaction.commandName === "stonehaven-display-main-roles") {
      const guild = interaction.guild;
      const names = [...new Set(rolesFor("main"))].filter(name => name !== "Bot");
      const targets = names
        .map(name => guild.roles.cache.find(role => role.name === name))
        .filter(role => role && role.editable && !role.hoist);
      if (!targets.length) {
        return interaction.editReply("All editable Stonehaven main-server roles are already set to display separately, or no matching roles were found.");
      }
      let updated = 0;
      const failed = [];
      for (let i = 0; i < targets.length; i += 8) {
        const batch = targets.slice(i, i + 8);
        const results = await Promise.allSettled(batch.map(role =>
          role.edit({ hoist: true, reason: "Display Stonehaven main-server roles separately" })
        ));
        results.forEach((result, index) => {
          if (result.status === "fulfilled") updated++;
          else failed.push(batch[index].name);
        });
      }
      let message = `Done. Enabled separate member-list display for ${updated} main-server roles.`;
      if (failed.length) message += ` Failed for ${failed.length}: ${failed.join(", ")}.`;
      return interaction.editReply(message);
    }

    const key = interaction.options.getString("server", true);
    const guild = interaction.guild;
    const me = await guild.members.fetchMe();
    const botHighest = me.roles.highest;

    const ordered = getOrder(key)
      .filter(name => name !== "Bot") // Keep the generic Bot utility role out of the ranked hierarchy.
      .map(name => guild.roles.cache.find(role => role.name === name))
      .filter(Boolean);

    if (!ordered.length) throw new Error("No Stonehaven roles found. Check that you selected the correct server.");

    const blocked = ordered.filter(role => !role.editable);
    const movable = ordered.filter(role => role.editable);
    if (!movable.length) {
      throw new Error(`The bot cannot edit any matching roles. Its highest role is "${botHighest.name}" (position ${botHighest.position}). Move the bot role above the Stonehaven roles and check Manage Roles.`);
    }

    // Discord.js supports a single bulk position update. This avoids waiting
    // for an individual API request for every role.
    if (movable.length > botHighest.position - 1) {
      throw new Error(`There are ${movable.length} movable roles, but the bot's highest role is only at position ${botHighest.position}. Move the bot role higher and try again.`);
    }

    // Move roles individually so Discord identifies exactly which role, if any,
    // it refuses to move. Bulk updates can return an unhelpful Missing Permissions.
    let updated = 0;
    const failed = [];
    let targetPosition = botHighest.position - 1;
    for (const role of movable) {
      try {
        await role.setPosition(targetPosition, { reason: "Stonehaven role hierarchy arrangement" });
        updated++;
        targetPosition--;
      } catch (error) {
        failed.push(`${role.name} (Discord error: ${error.code || error.message || "unknown"})`);
        console.error(`Could not move role "${role.name}" to position ${targetPosition}:`, error);
      }
    }

    const skipped = blocked.map(role => role.name);
    let reply = `Role ordering finished: moved ${updated} of ${movable.length} editable Stonehaven roles from highest to lowest.`;
    if (failed.length) reply += `\\n\\nCould not move ${failed.length} role(s): ${failed.join(", ")}.`;
    if (skipped.length) reply += `\\n\\nSkipped ${skipped.length} role(s) the bot cannot edit: ${skipped.join(", ")}.`;
    await interaction.editReply(reply);
  } catch (error) {
    console.error(error);
    await interaction.editReply(`Role ordering stopped: ${String(error.message || error).slice(0, 1600)}`);
  }
});


client.on("interactionCreate", async interaction => {
  if (!interaction.isButton() || !interaction.customId.startsWith("stonehaven_promotion_")) return;
  try {
    await interaction.deferReply({ephemeral:true});
    const parts=interaction.customId.split(":");
    const action=parts[0], applicantId=parts[1], requestedRank=decodeURIComponent(parts[2]||"");
    const requestId=parts[3]||"Unknown";
    if (!interaction.guild || serverNames[normalizeServerName(interaction.guild.name)]!=="main") return interaction.editReply("Promotion reviews are only available in the Stonehaven Main server.");
    const reviewer=await interaction.guild.members.fetch(interaction.user.id);
    if (!memberHasRank(reviewer,"Vice Chairman of the Board")) return interaction.editReply("Only Vice Chairman of the Board+ can review promotion requests.");
    if (!ranks.includes(requestedRank)) return interaction.editReply("The requested rank is no longer recognised.");
    const message=interaction.message, oldEmbed=message.embeds[0];
    if (!oldEmbed || !oldEmbed.title?.includes("PROMOTION REQUEST")) return interaction.editReply("This is not a valid Stonehaven promotion request.");
    const fields=(oldEmbed.fields||[]).map(f=>({name:f.name,value:f.value,inline:f.inline}));
    if ((fields.find(f=>f.name==="Review status")?.value||"Pending leadership review")!=="Pending leadership review") return interaction.editReply("This promotion request has already been reviewed.");
    const applicant=await interaction.guild.members.fetch(applicantId).catch(()=>null);
    if (!applicant) return interaction.editReply("The applicant is no longer in this server. No rank was changed.");
    if (action==="stonehaven_promotion_approve") {
      const role=interaction.guild.roles.cache.find(r=>r.name===requestedRank);
      if (!role) return interaction.editReply("The requested rank role does not exist in this server. No change was made.");
      if (!role.editable || !applicant.manageable) return interaction.editReply("The bot cannot manage the applicant or requested role. Check the bot's role hierarchy.");
      const existing=applicant.roles.cache.filter(r=>r.id!==role.id&&ranks.includes(r.name));
      if (existing.size) await applicant.roles.remove([...existing.keys()],"Stonehaven promotion approved by "+interaction.user.tag);
      if (!applicant.roles.cache.has(role.id)) await applicant.roles.add(role,"Stonehaven promotion approved by "+interaction.user.tag);
      const statusField=fields.find(f=>f.name==="Review status"); if(statusField) statusField.value="Approved by "+interaction.user.tag+" • "+new Date().toISOString();
      fields.push({name:"Decision",value:"Promotion approved and Discord rank role assigned."});
      await message.edit({embeds:[EmbedBuilder.from(oldEmbed).setFields(fields).setColor(0x57F287)],components:[]});
      const log=interaction.guild.channels.cache.find(ch=>ch.name==="promotion-logs"&&ch.isTextBased());
      if(log) await log.send({embeds:[new EmbedBuilder().setColor(0x57F287).setTitle("Promotion approved").addFields({name:"Request ID",value:requestId},{name:"Member",value:applicant.user.tag+" ("+applicant.id+")"},{name:"New rank",value:requestedRank},{name:"Approved by",value:interaction.user.tag}).setTimestamp()],allowedMentions:{parse:[]}});
      return interaction.editReply("Approved **"+applicant.user.tag+"** for **"+requestedRank+"**. Their Stonehaven Discord rank role has been updated. This does not change their Roblox group rank.");
    }
    if (action==="stonehaven_promotion_reject") {
      const statusField=fields.find(f=>f.name==="Review status"); if(statusField) statusField.value="Rejected by "+interaction.user.tag+" • "+new Date().toISOString();
      fields.push({name:"Decision",value:"Promotion request rejected. No rank was changed."});
      await message.edit({embeds:[EmbedBuilder.from(oldEmbed).setFields(fields).setColor(0xED4245)],components:[]});
      const log=interaction.guild.channels.cache.find(ch=>ch.name==="promotion-logs"&&ch.isTextBased());
      if(log) await log.send({embeds:[new EmbedBuilder().setColor(0xED4245).setTitle("Promotion request rejected").addFields({name:"Request ID",value:requestId},{name:"Member",value:applicant.user.tag+" ("+applicant.id+")"},{name:"Requested rank",value:requestedRank},{name:"Rejected by",value:interaction.user.tag}).setTimestamp()],allowedMentions:{parse:[]}});
      return interaction.editReply("Rejected the promotion request. No rank was changed.");
    }
    return interaction.editReply("Unknown promotion action.");
  } catch(error) {
    console.error("Stonehaven promotion review failed:",error);
    return interaction.editReply("The promotion review failed. Check the bot's role hierarchy and Railway logs.").catch(()=>{});
  }
});


client.on("interactionCreate", async interaction => {
  if (!interaction.isButton() || !interaction.customId.startsWith("stonehaven_appeal_")) return;
  try {
    await interaction.deferReply({ ephemeral: true });
    const [action, appellantId, appealId] = interaction.customId.split(":");
    if (!interaction.guild || serverNames[normalizeServerName(interaction.guild.name)] !== "main") {
      return interaction.editReply("Moderation appeals can only be reviewed in Stonehaven Main.");
    }
    const reviewer = await interaction.guild.members.fetch(interaction.user.id);
    if (!memberHasRank(reviewer, "Prison Inspector")) {
      return interaction.editReply("Only Prison Inspector+ can review moderation appeals.");
    }
    const message = interaction.message, oldEmbed = message.embeds[0];
    if (!oldEmbed || oldEmbed.title !== "⚖️ Stonehaven Moderation Appeal") return interaction.editReply("This is not a valid Stonehaven moderation appeal.");
    const fields = (oldEmbed.fields || []).map(field => ({ name: field.name, value: field.value, inline: field.inline }));
    const status = fields.find(field => field.name === "Review status");
    if (!status || status.value !== "Pending") return interaction.editReply("This appeal has already been reviewed.");
    const accepted = action === "stonehaven_appeal_accept";
    if (!accepted && action !== "stonehaven_appeal_deny") return interaction.editReply("Unknown appeal decision.");
    status.value = (accepted ? "Appeal upheld" : "Appeal rejected") + " by " + interaction.user.tag + " • " + new Date().toISOString();
    fields.push({ name: "Decision", value: accepted
      ? "The appeal was upheld. An authorised Facility Administration member must separately review and carry out any required change to the original moderation action."
      : "The appeal was rejected. The original moderation action remains unchanged." });
    await message.edit({ embeds: [EmbedBuilder.from(oldEmbed).setFields(fields).setColor(accepted ? 0x57F287 : 0xED4245)], components: [] });
    const appellant = await interaction.client.users.fetch(appellantId).catch(() => null);
    if (appellant) {
      try {
        await appellant.send({ embeds: [new EmbedBuilder().setColor(accepted ? 0x57F287 : 0xED4245).setTitle("Stonehaven moderation appeal update")
          .setDescription("Your appeal **" + appealId + "** has been " + (accepted ? "upheld" : "rejected") + ".")
          .addFields({ name: "Reviewed by", value: interaction.user.tag }, { name: "Next step", value: accepted
            ? "Facility Administration will separately review whether the original moderation action needs to be changed."
            : "The original moderation action remains in place." }).setTimestamp()] });
      } catch (_) {}
    }
    return interaction.editReply("Appeal **" + appealId + "** has been " + (accepted ? "upheld" : "rejected") + ". The decision has been recorded.");
  } catch (error) {
    console.error("Stonehaven moderation appeal review failed:", error);
    return interaction.editReply("The appeal review failed. Check permissions and Railway logs.").catch(() => {});
  }
});

client.on("interactionCreate", async interaction => {
  if (!interaction.isButton() || !interaction.customId.startsWith("stonehaven_staff_report_")) return;
  try {
    await interaction.deferReply({ ephemeral: true });
    const [action, subjectId, reportId] = interaction.customId.split(":");
    if (!interaction.guild || !serverIds[interaction.guildId] && !serverNames[normalizeServerName(interaction.guild.name)]) {
      return interaction.editReply("Staff incident reports can only be reviewed in an official Stonehaven server.");
    }
    const reviewer = await interaction.guild.members.fetch(interaction.user.id);
    if (!memberHasRank(reviewer, "Vice Chairman of the Board")) {
      return interaction.editReply("Only Vice Chairman of the Board+ can review staff incident reports.");
    }
    const message = interaction.message;
    const oldEmbed = message.embeds[0];
    if (!oldEmbed || oldEmbed.title !== "🛡️ Staff Incident Report") {
      return interaction.editReply("This is not a valid Stonehaven staff incident report.");
    }
    const fields = (oldEmbed.fields || []).map(field => ({ name: field.name, value: field.value, inline: field.inline }));
    const status = fields.find(field => field.name === "Review status");
    if (!status || status.value !== "Pending") {
      return interaction.editReply("This incident report has already been reviewed.");
    }
    const subject = await interaction.guild.members.fetch(subjectId).catch(() => null);
    const approved = action === "stonehaven_staff_report_approve";
    if (!approved && action !== "stonehaven_staff_report_reject") {
      return interaction.editReply("Unknown staff report review action.");
    }
    status.value = (approved ? "Substantiated" : "Unsubstantiated") + " • Reviewed by " + interaction.user.tag + " • " + new Date().toISOString();
    fields.push({ name: "Review decision", value: approved
      ? "The report was reviewed and marked substantiated. Any formal warning, restriction or other personnel action must be recorded separately by authorised leadership."
      : "The report was reviewed and marked unsubstantiated. No disciplinary action was taken through this report." });
    await message.edit({ embeds: [EmbedBuilder.from(oldEmbed).setFields(fields).setColor(approved ? 0x57F287 : 0x747F8D)], components: [] });
    const log = interaction.guild.channels.cache.find(channel => channel.name === "staff-report-logs" && channel.isTextBased());
    if (log) await log.send({ embeds: [new EmbedBuilder().setColor(approved ? 0x57F287 : 0x747F8D).setTitle("Staff incident report reviewed")
      .addFields({ name: "Report ID", value: reportId || "Unknown" }, { name: "Subject", value: subject ? subject.user.tag + " (" + subject.id + ")" : "<@" + subjectId + ">" },
        { name: "Decision", value: approved ? "Substantiated" : "Unsubstantiated" }, { name: "Reviewed by", value: interaction.user.tag }).setTimestamp()], allowedMentions: { parse: [] } });
    return interaction.editReply("Incident report " + reportId + " marked **" + (approved ? "substantiated" : "unsubstantiated") + "**. Any separate disciplinary action must be recorded independently.");
  } catch (error) {
    console.error("Stonehaven staff incident report review failed:", error);
    return interaction.editReply("The incident report review failed. Check bot permissions and Railway logs.").catch(() => {});
  }
});

client.on("interactionCreate", async interaction => {
  if (!interaction.isButton() || !interaction.customId.startsWith("stonehaven_application_")) return;
  try {
    await interaction.deferReply({ ephemeral: true });
    const [action, applicantId, encodedDepartment, applicationId] = interaction.customId.split(":");
    if (!interaction.guild || serverNames[normalizeServerName(interaction.guild.name)] !== "main") {
      return interaction.editReply("Department applications can only be reviewed in the Stonehaven Main server.");
    }
    const reviewer = await interaction.guild.members.fetch(interaction.user.id);
    if (!memberHasRank(reviewer, "Vice Chairman of the Board")) {
      return interaction.editReply("Only Vice Chairman of the Board+ can review department applications.");
    }
    const message = interaction.message;
    const oldEmbed = message.embeds[0];
    if (!oldEmbed || oldEmbed.title !== "📋 Department Application") {
      return interaction.editReply("This is not a valid Stonehaven department application.");
    }
    const fields = (oldEmbed.fields || []).map(field => ({ name: field.name, value: field.value, inline: field.inline }));
    const status = fields.find(field => field.name === "Review status");
    if (!status || status.value !== "Pending") {
      return interaction.editReply("This application has already been reviewed.");
    }
    const applicant = await interaction.guild.members.fetch(applicantId).catch(() => null);
    const department = decodeURIComponent(encodedDepartment || "");
    if (action === "stonehaven_application_approve") {
      status.value = "Approved by " + interaction.user.tag + " • " + new Date().toISOString();
      fields.push({ name: "Decision", value: "Application approved for " + department + ". Any department role or appointment must be assigned separately by authorised leadership." });
      await message.edit({ embeds: [EmbedBuilder.from(oldEmbed).setFields(fields).setColor(0x57F287)], components: [] });
      return interaction.editReply("Approved the department application for " + (applicant ? applicant.user.tag : "<@" + applicantId + ">") + ". Remember to assign any department role separately if appropriate.");
    }
    if (action === "stonehaven_application_reject") {
      status.value = "Rejected by " + interaction.user.tag + " • " + new Date().toISOString();
      fields.push({ name: "Decision", value: "Application rejected for " + department + ". No department appointment was made." });
      await message.edit({ embeds: [EmbedBuilder.from(oldEmbed).setFields(fields).setColor(0xED4245)], components: [] });
      return interaction.editReply("Rejected the department application. No department appointment was made.");
    }
    return interaction.editReply("Unknown application review action.");
  } catch (error) {
    console.error("Stonehaven department application review failed:", error);
    return interaction.editReply("The application review failed. Check the bot permissions and Railway logs.").catch(() => {});
  }
});

client.on("messageCreate", async message => {
  if (message.author.bot || !message.guild || !/(^|-)bgc(-|$)|background-check/i.test(message.channel.name)) return;
  const content = message.content.trim();
  const required = ["Applicant:", "Roblox Username:", "Department:", "Reason:", "Evidence:"];
  if (!required.every(label => new RegExp("^"+label.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),"im").test(content))) return;
  const applicantMatch = content.match(/^Applicant:\\s*(?:<@!?(\\d{17,20})>|(\\d{17,20})|(.+))$/im);
  const applicantId = applicantMatch && (applicantMatch[1] || applicantMatch[2]);
  const applicantText = applicantMatch ? (applicantId ? "<@"+applicantId+">" : applicantMatch[3].trim()) : "Not specified";
  const embed = new EmbedBuilder().setColor(0xC9A45C).setTitle("🔒 CONFIDENTIAL • BGC REVIEW")
    .setDescription(content.slice(0,3900))
    .addFields({name:"Submitted by",value:message.author.tag},{name:"Status",value:"Pending"})
    .setFooter({text:"Stonehaven • Restricted BGC review"}).setTimestamp();
  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId("stonehaven_bgc_review:"+message.id+":accept").setLabel("Accept").setStyle(ButtonStyle.Success),
    new ButtonBuilder().setCustomId("stonehaven_bgc_review:"+message.id+":deny").setLabel("Deny").setStyle(ButtonStyle.Danger),
    new ButtonBuilder().setCustomId("stonehaven_bgc_review:"+message.id+":halt").setLabel("Halt").setStyle(ButtonStyle.Secondary)
  );
  try {
    await message.channel.send({embeds:[embed],components:[row],allowedMentions:{parse:[]}});
    await message.react("📨").catch(()=>{});
  } catch(error) { console.error("BGC message intake failed:",error); }
});

const bgcDecisionReasons = {
  accept: [
    ["requirements_met","All required department criteria have been met."],
    ["positive_history","Relevant Stonehaven history and conduct are satisfactory."],
    ["evidence_verified","Submitted information and supporting evidence have been reviewed."],
    ["leadership_approved","Department leadership has confirmed the applicant is suitable."],
    ["no_concerns","No relevant concerns were identified in the submitted review."]
  ],
  deny: [
    ["requirements_not_met","The applicant does not meet the department's stated requirements."],
    ["inconsistent_information","The information provided contains significant inconsistencies."],
    ["evidence_concern","Submitted evidence raises an unresolved, relevant concern."],
    ["failed_assessment","The applicant did not meet the required department assessment standard."],
    ["ineligible","The applicant is currently ineligible under department policy."]
  ],
  halt: [
    ["missing_information","Required information is missing; clarification is needed."],
    ["evidence_unavailable","Supporting evidence is unavailable or cannot currently be verified."],
    ["further_review","Further review by the relevant department leadership is required."],
    ["identity_clarification","The applicant's Roblox account details need clarification."],
    ["pending_response","The review is waiting for a response or additional information."]
  ]
};

client.on("interactionCreate", async interaction => {
  if (!interaction.isStringSelectMenu() || !interaction.customId.startsWith("stonehaven_bgc_halt_deadline:")) return;
  try {
    const [,sourceMessageId,reviewMessageId] = interaction.customId.split(":");
    const handler = await interaction.guild.members.fetch(interaction.user.id);
    if (!handler.roles.cache.some(role => role.name === "BGC")) return interaction.reply({content:"You need the **BGC** role to review background checks.",ephemeral:true});
    const hours = interaction.values[0];
    if (!["24","48"].includes(hours)) return interaction.reply({content:"Choose a valid 24- or 48-hour deadline.",ephemeral:true});
    const menu = new StringSelectMenuBuilder()
      .setCustomId("stonehaven_bgc_reason_select:"+sourceMessageId+":"+reviewMessageId+":halt:"+hours)
      .setPlaceholder("Choose a reason for the halt")
      .addOptions(...bgcDecisionReasons.halt.map(([value,label])=>({label,value,description:"Use this reason for the halt."})),{label:"Other — enter a custom reason",value:"other",description:"Write a specific reason."});
    return interaction.update({content:"**Choose the reason for placing this BGC on hold:**",components:[new ActionRowBuilder().addComponents(menu)]});
  } catch(error) {
    console.error("BGC halt deadline selection failed:",error);
    return interaction.reply({content:"Could not set the BGC deadline.",ephemeral:true}).catch(()=>{});
  }
});

client.on("interactionCreate", async interaction => {
  if (!interaction.isButton() || !interaction.customId.startsWith("stonehaven_bgc_halt_action:")) return;
  try {
    const [,reviewMessageId,action] = interaction.customId.split(":");
    const handler = await interaction.guild.members.fetch(interaction.user.id);
    if (!handler.roles.cache.some(role => role.name === "BGC")) return interaction.reply({content:"You need the **BGC** role to action this BGC.",ephemeral:true});
    const message = await interaction.channel.messages.fetch(reviewMessageId).catch(()=>null);
    if (!message) return interaction.reply({content:"Could not find the BGC review.",ephemeral:true});
    const record = message.embeds[0];
    const fields = (record?.fields||[]).map(f=>({name:f.name,value:f.value,inline:f.inline}));
    const status = fields.find(f=>f.name==="Status");
    if (!record || record.title!=="🔒 CONFIDENTIAL • BGC REVIEW" || !status || !status.value.startsWith("Halted")) {
      return interaction.reply({content:"This BGC is not currently halted.",ephemeral:true});
    }
    if (!["complete","deny"].includes(action)) return interaction.reply({content:"Unknown BGC action.",ephemeral:true});
    if (action === "deny") {
      const menu = new StringSelectMenuBuilder().setCustomId("stonehaven_bgc_denial_path:"+message.id+":halted")
        .setPlaceholder("Choose the applicant's next step")
        .addOptions(
          {label:"Retake Application",value:"retake_application",description:"Applicant must submit a new department application."},
          {label:"Redo BGC",value:"redo_bgc",description:"Applicant must complete a new BGC."}
        );
      return interaction.reply({content:"**Choose one required next step for the applicant:**",components:[new ActionRowBuilder().addComponents(menu)],ephemeral:true});
    }
    status.value = "Completed and Approved by " + interaction.user.tag + " • " + new Date().toISOString();
    fields.push({name:"Final handler",value:interaction.user.tag});
    fields.push({name:"Final action",value:"The required action was completed and the BGC was approved."});
    await message.edit({embeds:[EmbedBuilder.from(record).setFields(fields).setColor(0x57F287)],components:[]});
    return interaction.reply({content:"BGC marked **Completed and Approved**.",ephemeral:true});
  } catch(error) {
    console.error("BGC halted follow-up action failed:",error);
    return interaction.reply({content:"Could not update the halted BGC.",ephemeral:true}).catch(()=>{});
  }
});

client.on("interactionCreate", async interaction => {
  if (!interaction.isButton() || !interaction.customId.startsWith("stonehaven_bgc_review:")) return;
  try {
    const [,sourceMessageId,action] = interaction.customId.split(":");
    const handler = await interaction.guild.members.fetch(interaction.user.id);
    if (!handler.roles.cache.some(role => role.name === "BGC")) {
      return interaction.reply({content:"You need the **BGC** role to review background checks.",ephemeral:true});
    }
    const record = interaction.message.embeds[0];
    const status = (record?.fields||[]).find(f=>f.name==="Status");
    if (!record || record.title !== "🔒 CONFIDENTIAL • BGC REVIEW" || !status || status.value!=="Pending") {
      return interaction.reply({content:"This BGC has already been actioned or is not valid.",ephemeral:true});
    }
    if (!bgcDecisionReasons[action]) return interaction.reply({content:"Unknown BGC action.",ephemeral:true});
    if (action === "halt") {
      const deadlineMenu = new StringSelectMenuBuilder()
        .setCustomId("stonehaven_bgc_halt_deadline:"+sourceMessageId+":"+interaction.message.id)
        .setPlaceholder("Choose the halt deadline")
        .addOptions(
          {label:"24 hours",value:"24",description:"Give the applicant 24 hours to complete the required action."},
          {label:"48 hours",value:"48",description:"Give the applicant 48 hours to complete the required action."}
        );
      return interaction.reply({content:"**Choose how long the applicant has to complete the required action:**",components:[new ActionRowBuilder().addComponents(deadlineMenu)],ephemeral:true});
    }
    if (action === "deny") {
      const menu = new StringSelectMenuBuilder().setCustomId("stonehaven_bgc_denial_path:"+sourceMessageId+":"+interaction.message.id)
        .setPlaceholder("Choose the applicant's next step")
        .addOptions(
          {label:"Retake Application",value:"retake_application",description:"Applicant must submit a new department application."},
          {label:"Redo BGC",value:"redo_bgc",description:"Applicant must complete a new BGC."}
        );
      return interaction.reply({content:"**Choose one required next step for the applicant:**",components:[new ActionRowBuilder().addComponents(menu)],ephemeral:true});
    }
    const options = bgcDecisionReasons[action].map(([value,label])=>({label,value,description:"Use this reason for the decision."}));
    options.push({label:"Other — enter a custom reason",value:"other",description:"Write a specific reason not listed above."});
    const menu = new StringSelectMenuBuilder()
      .setCustomId("stonehaven_bgc_reason_select:"+sourceMessageId+":"+interaction.message.id+":"+action)
      .setPlaceholder("Choose a reason for "+action)
      .addOptions(options);
    return interaction.reply({content:"**Choose the reason for this BGC decision:**",components:[new ActionRowBuilder().addComponents(menu)],ephemeral:true});
  } catch(error) {
    console.error("BGC review button failed:",error);
    if (!interaction.replied && !interaction.deferred) return interaction.reply({content:"Could not open the BGC reason choices.",ephemeral:true}).catch(()=>{});
  }
});

client.on("interactionCreate", async interaction => {
  if (!interaction.isStringSelectMenu() || !interaction.customId.startsWith("stonehaven_bgc_denial_path:")) return;
  try {
    const [,firstId,secondId] = interaction.customId.split(":");
    const handler = await interaction.guild.members.fetch(interaction.user.id);
    if (!handler.roles.cache.some(role => role.name === "BGC")) return interaction.reply({content:"You need the **BGC** role to review background checks.",ephemeral:true});
    const choice = interaction.values[0];
    if (!["retake_application","redo_bgc"].includes(choice)) return interaction.reply({content:"Choose one valid next step.",ephemeral:true});
    if (secondId === "halted") {
      const reviewMessage = await interaction.channel.messages.fetch(firstId).catch(()=>null);
      if (!reviewMessage) return interaction.update({content:"Could not find the halted BGC.",components:[]});
      const record = reviewMessage.embeds[0];
      const fields = (record?.fields||[]).map(f=>({name:f.name,value:f.value,inline:f.inline}));
      const status = fields.find(f=>f.name==="Status");
      if (!record || record.title!=="🔒 CONFIDENTIAL • BGC REVIEW" || !status || !status.value.startsWith("Halted")) return interaction.update({content:"This BGC is no longer halted.",components:[]});
      status.value = "Denied by " + interaction.user.tag + " • " + new Date().toISOString();
      fields.push({name:"Final handler",value:interaction.user.tag},{name:"Final action",value:"The BGC was manually denied by an authorised BGC handler."},{name:"Applicant next step",value:choice==="retake_application"?"**Retake Application** — submit a new department application.":"**Redo BGC** — complete a new background check."});
      await reviewMessage.edit({embeds:[EmbedBuilder.from(record).setFields(fields).setColor(0xED4245)],components:[]});
      return interaction.update({content:"BGC manually denied. Required next step: **"+(choice==="retake_application"?"Retake Application":"Redo BGC")+"**.",components:[]});
    }
    const menu = new StringSelectMenuBuilder().setCustomId("stonehaven_bgc_reason_select:"+firstId+":"+secondId+":deny::"+choice)
      .setPlaceholder("Choose a reason for denial")
      .addOptions(...bgcDecisionReasons.deny.map(([value,label])=>({label,value,description:"Use this reason for the denial."})),{label:"Other — enter a custom reason",value:"other",description:"Write a specific reason not listed above."});
    return interaction.update({content:"**Choose the reason for denying this BGC:**",components:[new ActionRowBuilder().addComponents(menu)]});
  } catch(error) {
    console.error("BGC denial next-step selection failed:",error);
    return interaction.reply({content:"Could not record the denial next step.",ephemeral:true}).catch(()=>{});
  }
});

client.on("interactionCreate", async interaction => {
  if (!interaction.isStringSelectMenu() || !interaction.customId.startsWith("stonehaven_bgc_reason_select:")) return;
  try {
    const [,sourceMessageId,reviewMessageId,action,deadlineHours,nextStep] = interaction.customId.split(":");
    const handler = await interaction.guild.members.fetch(interaction.user.id);
    if (!handler.roles.cache.some(role => role.name === "BGC")) return interaction.reply({content:"You need the **BGC** role to review background checks.",ephemeral:true});
    if (!bgcDecisionReasons[action]) return interaction.reply({content:"Unknown BGC action.",ephemeral:true});
    const selected = interaction.values[0];
    if (selected === "other") {
      const modal = new ModalBuilder()
        .setCustomId("stonehaven_bgc_reason:"+sourceMessageId+":"+reviewMessageId+":"+action+":"+(deadlineHours||"")+":"+(nextStep||""))
        .setTitle(action.charAt(0).toUpperCase()+action.slice(1)+" BGC");
      const reason = new TextInputBuilder()
        .setCustomId("decision_reason")
        .setLabel("Enter your reason")
        .setStyle(TextInputStyle.Paragraph)
        .setPlaceholder("Explain the decision clearly...")
        .setMinLength(5)
        .setMaxLength(1000)
        .setRequired(true);
      modal.addComponents(new ActionRowBuilder().addComponents(reason));
      return interaction.showModal(modal);
    }
    const preset = bgcDecisionReasons[action].find(([value])=>value===selected);
    if (!preset) return interaction.reply({content:"That reason is not recognised.",ephemeral:true});
    const reviewMessage = await interaction.channel.messages.fetch(reviewMessageId).catch(()=>null);
    if (!reviewMessage) return interaction.reply({content:"Could not find the BGC review message.",ephemeral:true});
    const record = reviewMessage.embeds[0];
    const fields = (record?.fields||[]).map(f=>({name:f.name,value:f.value,inline:f.inline}));
    const status = fields.find(f=>f.name==="Status");
    if (!record || record.title!=="🔒 CONFIDENTIAL • BGC REVIEW" || !status || status.value!=="Pending") {
      return interaction.reply({content:"This BGC has already been actioned.",ephemeral:true});
    }
    const decisions = {accept:"Accepted",deny:"Denied",halt:"Halted"};
    const now = Date.now();
    const deadline = action === "halt" ? now + Number(deadlineHours || 24) * 60 * 60 * 1000 : null;
    status.value = decisions[action]+" by "+interaction.user.tag+" • "+new Date(now).toISOString();
    fields.push({name:"Handler",value:interaction.user.tag},{name:"Decision reason",value:preset[1]});
    if (action === "deny") fields.push({name:"Applicant next step",value:nextStep==="retake_application"?"**Retake Application** — submit a new department application.":"**Redo BGC** — complete a new background check."});
    if (action === "halt") fields.push({name:"Action deadline",value:"<t:"+Math.floor(deadline/1000)+":F> (<t:"+Math.floor(deadline/1000)+":R>). If the deadline passes, this BGC remains **Halted** until a BGC handler manually completes or denies it."});
    const followup = action === "halt" ? [new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId("stonehaven_bgc_halt_action:"+reviewMessage.id+":complete").setLabel("Completed & Approve").setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId("stonehaven_bgc_halt_action:"+reviewMessage.id+":deny").setLabel("Manually Deny").setStyle(ButtonStyle.Danger)
    )] : [];
    await reviewMessage.edit({embeds:[EmbedBuilder.from(record).setFields(fields).setColor(action==="accept"||action==="halt"?0x57F287:0xED4245)],components:followup});
    const source = await interaction.channel.messages.fetch(sourceMessageId).catch(()=>null);
    if(source) await source.react(action==="accept"?"✅":action==="deny"?"❌":"⏸️").catch(()=>{});
    return interaction.update({content:"BGC marked **"+decisions[action]+"**. The selected reason has been recorded.",components:[]});
  } catch(error) {
    console.error("BGC preset reason selection failed:",error);
    if (!interaction.replied && !interaction.deferred) return interaction.reply({content:"Could not process this BGC reason.",ephemeral:true}).catch(()=>{});
  }
});

client.on("interactionCreate", async interaction => {
  if (!interaction.isModalSubmit() || !interaction.customId.startsWith("stonehaven_bgc_reason:")) return;
  try {
    await interaction.deferReply({ephemeral:true});
    const [,sourceMessageId,reviewMessageId,action,deadlineHours,nextStep] = interaction.customId.split(":");
    const handler = await interaction.guild.members.fetch(interaction.user.id);
    if (!handler.roles.cache.some(role => role.name === "BGC")) return interaction.editReply("You need the **BGC** role to review background checks.");
    const decisions = {accept:"Accepted",deny:"Denied",halt:"Halted"};
    if (!decisions[action]) return interaction.editReply("Unknown BGC action.");
    const reviewMessage = await interaction.channel.messages.fetch(reviewMessageId).catch(()=>null);
    if (!reviewMessage) return interaction.editReply("Could not find the BGC review message.");
    const record = reviewMessage.embeds[0];
    if (!record || record.title !== "🔒 CONFIDENTIAL • BGC REVIEW") return interaction.editReply("This is not a valid BGC review.");
    const fields = (record.fields||[]).map(f=>({name:f.name,value:f.value,inline:f.inline}));
    const status = fields.find(f=>f.name==="Status");
    if (!status || status.value!=="Pending") return interaction.editReply("This BGC has already been actioned.");
    const reason = interaction.fields.getTextInputValue("decision_reason").trim();
    if (reason.length < 5) return interaction.editReply("Please provide a meaningful reason of at least 5 characters.");
    const now = Date.now();
    const deadline = action === "halt" ? now + Number(deadlineHours || 24) * 60 * 60 * 1000 : null;
    status.value = decisions[action]+" by "+interaction.user.tag+" • "+new Date(now).toISOString();
    fields.push({name:"Handler",value:interaction.user.tag},{name:"Decision reason",value:reason.slice(0,1000)});
    if (action === "deny") fields.push({name:"Applicant next step",value:nextStep==="retake_application"?"**Retake Application** — submit a new department application.":"**Redo BGC** — complete a new background check."});
    if (action === "halt") fields.push({name:"Action deadline",value:"<t:"+Math.floor(deadline/1000)+":F> (<t:"+Math.floor(deadline/1000)+":R>). If the deadline passes, this BGC remains **Halted** until a BGC handler manually completes or denies it."});
    const followup = action === "halt" ? [new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId("stonehaven_bgc_halt_action:"+reviewMessage.id+":complete").setLabel("Completed & Approve").setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId("stonehaven_bgc_halt_action:"+reviewMessage.id+":deny").setLabel("Manually Deny").setStyle(ButtonStyle.Danger)
    )] : [];
    await reviewMessage.edit({embeds:[EmbedBuilder.from(record).setFields(fields).setColor(action==="accept"||action==="halt"?0x57F287:0xED4245)],components:followup});
    const source = await interaction.channel.messages.fetch(sourceMessageId).catch(()=>null);
    if(source) await source.react(action==="accept"?"✅":action==="deny"?"❌":"⏸️").catch(()=>{});
    return interaction.editReply("BGC marked **"+decisions[action]+"** and the reason has been recorded.");
  } catch(error) {
    console.error("BGC custom reason submission failed:",error);
    return interaction.editReply("Could not process this BGC decision. Check bot permissions and Railway logs.").catch(()=>{});
  }
});
client.login(token);
