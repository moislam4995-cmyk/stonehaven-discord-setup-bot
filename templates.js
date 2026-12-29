const ranks = [
"Cadet Officer","Correctional Officer","Emergency Response Team","Commander",
"Prison Inspector","Deputy Warden","Warden","Superintendent","Deputy Chairperson",
"Chairperson","Deputy Facility Director","Facility Director","Community Advisory Council",
"Senior Community Advisory Council","Deputy Commissioner","Commissioner",
"Senior Commissioner","Board of Governors","Assistant Chief of Staff",
"Deputy Chief of Staff","Chief of Staff","Deputy Board Director","Board Director",
"Board of Directors","Deputy Chief Executive Officer","Chief Executive Officer",
"Executive Director","Senior Executive Director","Vice Chairman of the Board",
"Chairman of the Board","Co-Founder & Principal","Founder & Principal"
];

const deptNames = {
  PSA: "Personnel Support Agency",
  "I&I": "Intelligence & Investigations",
  FA: "Facility Administration",
  CR: "Community Relations",
  EAT: "Events & Activities Team",
  FC: "Facility Command",
  SSD: "Staff Standards Department",
  "C&M": "Communications & Media",
  ST: "Sales Team"
};
const deptRoles = (codes) => codes.flatMap(code => [
  `${code} Director`, `${code} Co-Director`, `${code} Deputy Director`,
  `${code} Assistant Director`, `${code} Department Executive`,
  `${code} Senior Department Staff`, `${code} Department Staff`,
  `${code} Junior Department Staff`, `${code} Department Trainee`,
  `${code} Department Member`
]);

const mainExtras = [
"Verified Member","Community Member","New Member","Visitor","Veteran Member",
"Community Contributor","Content Creator","Partner Representative","Event Participant",
"Event Winner","Muted","Restricted Member",
"Server Moderator","Senior Moderator","Trial Moderator","Administrator",
"Senior Administrator","Head Administrator","Community Manager","Support Manager",
"Support Team Lead","Support Team","Senior Support","Junior Support",
"Session Host","Session Co-Host","Session Assistant","Session Supervisor",
"Shift Host","Training Host","Inspection Host","Emergency Training Host",
"Event Host","Event Co-Host","Event Assistant","Event Winner",
"Shift Notifications","Training Notifications","Event Notifications",
"Announcement Notifications","Department Notifications","Partnership Notifications",
"Update Notifications","Giveaway Notifications","Poll Notifications","Community News",
"Commended Member","Outstanding Staff","Staff of the Month","Long Service Award",
"Community Champion","Training Excellence","Operational Excellence",
"Leadership Recognition","Service Recognition","Founders Circle",
"Management Team","Executive Management","Senior Management","Facility Management",
"Operations Management","Personnel Management","Community Management",
"Department Leadership","Department Executive Board","Board Liaison",
"Policy Reviewer","Appeals Reviewer","Application Reviewer","Interview Panel",
"Training Assessor","Training Instructor","Quota Reviewer","Activity Reviewer",
"Promotion Reviewer","Rank Request Reviewer","Audit Reviewer","Records Officer",
"Logistics Officer","Event Coordinator","Partnership Manager","Media Manager",
"Communications Officer","Public Information Officer","Incident Coordinator",
"Emergency Coordinator","Inspection Officer","Quality Assurance",
"Compliance Officer","Risk Reviewer","Case Manager","Case Supervisor",
"Personnel Liaison","Staff Mentor","Staff Trainer","Senior Trainer",
"Probationary Staff","On Leave","Away From Keyboard","Bot"
];

const channelGroups = {
  main: [
    ["━━ INFORMATION","welcome","server-rules","how-to-join","facility-information","department-directory"],
    ["━━ IMPORTANT ANNOUNCEMENTS","announcements","important-notices","game-updates","policy-updates"],
    ["━━ COMMUNITY","general-chat","media-sharing","introductions","questions","suggestions","polls"],
    ["━━ SUPPORT & ASSISTANCE","open-a-ticket","support-guide","player-help","report-a-player","appeals"],
    ["━━ FACILITY OPERATIONS","facility-news","facility-status","operational-updates","community-reports"],
    ["━━ SHIFTS & TRAINING","shift-announcements","shift-schedule","training-announcements","training-schedule","session-results"],
    ["━━ EVENTS & ACTIVITIES","event-announcements","event-calendar","event-chat","competition-results"],
    ["━━ MEDIA & PUBLIC RELATIONS","media-announcements","content-submissions","partnership-news","creator-showcase"],
    ["━━ STAFF INFORMATION","staff-guide","staff-directory","staff-notices","staff-resources"],
    ["━━ STAFF COMMUNICATIONS","staff-chat","staff-questions","staff-feedback","staff-availability"],
    ["━━ MANAGEMENT","management-announcements","management-discussion","executive-updates"],
    ["━━ VOICE CHANNELS","Community Lounge","Staff Lounge","Shift Briefing","Training Room"],
        ["━━ STAFF & RANK LOGS","rank-change-logs","promotion-logs","demotion-logs","staff-join-logs","staff-leave-logs","staff-role-logs"],
    ["━━ COMMUNITY & SECURITY LOGS","member-join-logs","member-leave-logs","message-delete-logs","message-edit-logs","voice-activity-logs","moderation-logs","ticket-logs"],
["━━ SERVER RECORDS","public-records","community-highlights"],
    ["━━ DEPARTMENT INFORMATION","department-announcements","department-applications","department-faq"]
  ],
  admin: [
    ["━━ INFORMATION","welcome","server-rules","administration-guide","staff-directory","department-directory"],
    ["━━ ADMINISTRATION ANNOUNCEMENTS","admin-announcements","staff-notices","policy-updates","administrative-changes"],
    ["━━ PERSONNEL SUPPORT AGENCY","psa-announcements","psa-general","personnel-enquiries","staff-assistance","complaints","staff-reports","appeals","personnel-escalations"],
    ["━━ FACILITY ADMINISTRATION","fa-announcements","fa-general","moderation-discussion","player-reports","exploiter-reports","disciplinary-actions","server-monitoring","incident-reports"],
    ["━━ RECRUITMENT & APPLICATIONS","recruitment-announcements","applications","application-reviews","interview-coordination","recruitment-records"],
    ["━━ STAFF OPERATIONS","staff-activity","staff-quotas","staff-training","staff-performance","staff-recommendations"],
    ["━━ LEADERSHIP","department-leadership","psa-leadership","fa-leadership","administration-management","executive-office"],
        ["━━ PERSONNEL & RANK LOGS","rank-change-logs","promotion-logs","demotion-logs","rank-request-logs","department-appointment-logs","staff-role-change-logs","staff-join-leave-logs"],
    ["━━ APPLICATION & DISCIPLINARY LOGS","application-logs","interview-logs","warning-logs","strike-logs","suspension-logs","termination-logs","appeal-logs"],
    ["━━ SYSTEM & ACCESS LOGS","command-logs","permission-change-logs","channel-access-logs","security-alert-logs","bot-error-logs"],
["━━ RECORDS & VOICE","administration-logs","personnel-records","moderation-logs","audit-records","Administration Lounge","Management Meeting","PSA Meeting","FA Meeting"]
  ],
  intelligence: [
    ["━━ INTELLIGENCE INFORMATION","welcome","server-rules","intelligence-procedures","security-guidelines","staff-directory"],
    ["━━ COMMAND","command-announcements","director-briefings","command-discussion","executive-instructions"],
    ["━━ INTELLIGENCE OPERATIONS","intelligence-general","intelligence-reports","intelligence-analysis","intelligence-requests","intelligence-escalations","information-review"],
    ["━━ INVESTIGATIONS","investigation-requests","active-investigations","closed-investigations","case-discussion","incident-investigations","serious-case-review"],
    ["━━ EVIDENCE MANAGEMENT","evidence-submissions","evidence-review","evidence-register","evidence-archive","case-documentation"],
    ["━━ PERSONNEL","personnel-concerns","staff-investigations","conduct-referrals","investigator-assignments"],
    ["━━ TRAINING","training-announcements","investigator-training","case-assessments","training-records"],
    ["━━ RECORDS & VOICE","intelligence-audit-logs","case-access-logs","investigation-archive","restricted-records","Command Meeting","Investigation Meeting","Intelligence Briefing","Secure Voice Room"]
  ],
  headquarters: [
    ["━━ HEADQUARTERS INFORMATION","welcome","server-rules","department-directory","headquarters-guide","department-announcements"],
    ["━━ DEPARTMENT LEADERSHIP","directors-announcements","director-discussion","co-director-discussion","department-executives","leadership-meetings"],
    ["━━ COMMUNITY RELATIONS","cr-announcements","cr-general","partnerships","affiliate-applications","community-feedback","public-relations","community-outreach"],
    ["━━ EVENTS & ACTIVITIES TEAM","eat-announcements","eat-general","event-planning","event-scheduling","competition-planning","shift-coordination","event-results"],
    ["━━ FACILITY COMMAND","fc-announcements","fc-general","facility-operations","operational-planning","facility-inspections","emergency-coordination","operational-reports"],
    ["━━ COMMUNICATIONS & MEDIA","media-announcements","media-general","graphic-design","video-production","photography","content-planning","press-releases"],
    ["━━ SHARED OPERATIONS","cross-department-projects","department-requests","staff-training","department-resources","department-records"],
    ["━━ VOICE CHANNELS","Headquarters Lounge","Leadership Meeting","Department Meeting","Event Planning Room","Operations Room"]
  ],
  sales: [["━━ SALES INFORMATION","welcome","server-rules","sales-handbook","product-catalogue","pricing-and-policies","how-to-purchase"],["━━ SALES ANNOUNCEMENTS","sales-announcements","new-products","offers-and-promotions","service-updates"],["━━ CUSTOMER ENQUIRIES","open-sales-ticket","purchase-questions","rank-enquiries","department-enquiries","product-enquiries"],["━━ RANK SALES","rank-packages","rank-pricing","rank-eligibility","rank-upgrade-requests","rank-sales-chat"],["━━ IN-GAME PRODUCTS","weapons-and-equipment","equipment-catalogue","weapon-packages","gamepasses","in-game-product-requests"],["━━ DEPARTMENT SALES","department-memberships","department-packages","department-eligibility","department-access-requests","department-sales-chat"],["━━ PREMIUM SERVICES","priority-host","elite-host","premium-privileges","exclusive-packages","custom-orders"],["━━ ORDERS & PAYMENTS","new-orders","pending-payments","payment-verification","verified-purchases","order-fulfilment"],["━━ CUSTOMER CARE","customer-support","purchase-tracking","refund-requests","disputes-and-complaints","customer-feedback"],["━━ SALES OPERATIONS","sales-team-chat","sales-shift-planning","sales-training","sales-resources","sales-questions"],["━━ MANAGEMENT & COMPLIANCE","sales-management","sales-performance","sales-quotas","sales-compliance","sales-investigations"],    ["━━ PURCHASE & TRANSACTION LOGS","buy-logs","purchase-logs","order-created-logs","payment-submission-logs","payment-verification-logs","purchase-confirmation-logs","order-fulfilment-logs"],
    ["━━ SALES & CUSTOMER LOGS","rank-purchase-logs","rank-change-logs","product-purchase-logs","department-purchase-logs","premium-package-logs","refund-logs","dispute-logs","customer-ticket-logs"],
    ["━━ SALES SECURITY & AUDIT LOGS","sales-staff-action-logs","sales-permission-logs","catalogue-change-logs","pricing-change-logs","sales-command-logs","sales-security-alerts"],
["━━ RECORDS & AUDIT","sales-records","transaction-ledger","refund-records","sales-audit-logs","restricted-cases"],["━━ SALES VOICE CHANNELS","Sales Lounge","Customer Support Room","Sales Briefing Room","Training Room","Management Meeting"]],
  standards: [
    ["━━ STANDARDS INFORMATION","welcome","server-rules","standards-handbook","confidentiality-policy","staff-directory"],
    ["━━ SSD LEADERSHIP","ssd-announcements","director-office","co-director-office","leadership-discussion","leadership-meetings"],
    ["━━ STAFF CONDUCT","conduct-reports","conduct-referrals","professional-standards","staff-concerns","conduct-assessments","standards-reviews"],
    ["━━ INVESTIGATIONS","review-requests","active-reviews","completed-reviews","staff-investigations","evidence-review","case-discussion"],
    ["━━ COMPLIANCE","compliance-reports","policy-compliance","standards-monitoring","department-audits","recommendations"],
    ["━━ PERSONNEL STANDARDS","staff-performance","leadership-conduct","professional-development","standards-training","training-assessments"],
    ["━━ RECORDS","case-register","confidential-records","evidence-register","closed-case-archive","audit-logs","access-logs"],
    ["━━ VOICE CHANNELS","SSD Lounge","Leadership Meeting","Case Review Room","Private Interview Room","Standards Briefing"]
  ]
};

const privateCodes = {
  main: [],
  admin: ["PSA","FA"],
  intelligence: ["I&I"],
  headquarters: ["CR","EAT","FC","C&M"],
  standards: ["SSD"],
  sales: ["ST"]
};

const extraByServer = {
  sales: ["Rank Sales Director","Rank Sales Deputy Director","Rank Sales Manager","Rank Sales Assistant Manager","Rank Sales Senior Officer","Rank Sales Officer","Rank Sales Junior Officer","Rank Sales Assistant","Rank Sales Trainee","Rank Sales Specialist","Product Sales Director","Product Sales Deputy Director","Product Sales Manager","Product Sales Assistant Manager","Product Sales Senior Officer","Product Sales Officer","Product Sales Junior Officer","Product Sales Assistant","Product Sales Trainee","Product Sales Specialist","Department Sales Director","Department Sales Deputy Director","Department Sales Manager","Department Sales Assistant Manager","Department Sales Senior Officer","Department Sales Officer","Department Sales Junior Officer","Department Sales Assistant","Department Sales Trainee","Department Sales Specialist","Weapons Sales Director","Weapons Sales Deputy Director","Weapons Sales Manager","Weapons Sales Assistant Manager","Weapons Sales Senior Officer","Weapons Sales Officer","Weapons Sales Junior Officer","Weapons Sales Assistant","Weapons Sales Trainee","Weapons Sales Specialist","Membership Sales Director","Membership Sales Deputy Director","Membership Sales Manager","Membership Sales Assistant Manager","Membership Sales Senior Officer","Membership Sales Officer","Membership Sales Junior Officer","Membership Sales Assistant","Membership Sales Trainee","Membership Sales Specialist","Customer Relations Director","Customer Relations Deputy Director","Customer Relations Manager","Customer Relations Assistant Manager","Customer Relations Senior Officer","Customer Relations Officer","Customer Relations Junior Officer","Customer Relations Assistant","Customer Relations Trainee","Customer Relations Specialist","Payment Verification Director","Payment Verification Deputy Director","Payment Verification Manager","Payment Verification Assistant Manager","Payment Verification Senior Officer","Payment Verification Officer","Payment Verification Junior Officer","Payment Verification Assistant","Payment Verification Trainee","Payment Verification Specialist","Order Fulfilment Director","Order Fulfilment Deputy Director","Order Fulfilment Manager","Order Fulfilment Assistant Manager","Order Fulfilment Senior Officer","Order Fulfilment Officer","Order Fulfilment Junior Officer","Order Fulfilment Assistant","Order Fulfilment Trainee","Order Fulfilment Specialist","Refunds and Disputes Director","Refunds and Disputes Deputy Director","Refunds and Disputes Manager","Refunds and Disputes Assistant Manager","Refunds and Disputes Senior Officer","Refunds and Disputes Officer","Refunds and Disputes Junior Officer","Refunds and Disputes Assistant","Refunds and Disputes Trainee","Refunds and Disputes Specialist","Sales Compliance Director","Sales Compliance Deputy Director","Sales Compliance Manager","Sales Compliance Assistant Manager","Sales Compliance Senior Officer","Sales Compliance Officer","Sales Compliance Junior Officer","Sales Compliance Assistant","Sales Compliance Trainee","Sales Compliance Specialist","Promotions Director","Promotions Deputy Director","Promotions Manager","Promotions Assistant Manager","Promotions Senior Officer","Promotions Officer","Promotions Junior Officer","Promotions Assistant","Promotions Trainee","Promotions Specialist","Product Catalogue Director","Product Catalogue Deputy Director","Product Catalogue Manager","Product Catalogue Assistant Manager","Product Catalogue Senior Officer","Product Catalogue Officer","Product Catalogue Junior Officer","Product Catalogue Assistant","Product Catalogue Trainee","Product Catalogue Specialist","Partnership Sales Director","Partnership Sales Deputy Director","Partnership Sales Manager","Partnership Sales Assistant Manager","Partnership Sales Senior Officer","Partnership Sales Officer","Partnership Sales Junior Officer","Partnership Sales Assistant","Partnership Sales Trainee","Partnership Sales Specialist","Sales Training Director","Sales Training Deputy Director","Sales Training Manager","Sales Training Assistant Manager","Sales Training Senior Officer","Sales Training Officer","Sales Training Junior Officer","Sales Training Assistant","Sales Training Trainee","Sales Training Specialist","Sales Quality Assurance Director","Sales Quality Assurance Deputy Director","Sales Quality Assurance Manager","Sales Quality Assurance Assistant Manager","Sales Quality Assurance Senior Officer","Sales Quality Assurance Officer","Sales Quality Assurance Junior Officer","Sales Quality Assurance Assistant","Sales Quality Assurance Trainee","Sales Quality Assurance Specialist","Sales Records Director","Sales Records Deputy Director","Sales Records Manager","Sales Records Assistant Manager","Sales Records Senior Officer","Sales Records Officer","Sales Records Junior Officer","Sales Records Assistant","Sales Records Trainee","Sales Records Specialist","Sales Security Director","Sales Security Deputy Director","Sales Security Manager","Sales Security Assistant Manager","Sales Security Senior Officer","Sales Security Officer","Sales Security Junior Officer","Sales Security Assistant","Sales Security Trainee","Sales Security Specialist","Sales Support Director","Sales Support Deputy Director","Sales Support Manager","Sales Support Assistant Manager","Sales Support Senior Officer","Sales Support Officer","Sales Support Junior Officer","Sales Support Assistant","Sales Support Trainee","Sales Support Specialist","Sales Analytics Director","Sales Analytics Deputy Director","Sales Analytics Manager","Sales Analytics Assistant Manager","Sales Analytics Senior Officer","Sales Analytics Officer","Sales Analytics Junior Officer","Sales Analytics Assistant","Sales Analytics Trainee","Sales Analytics Specialist"],

  admin: ["Administration Director","Administration Deputy Director","Administration Executive","PSA Caseworker","PSA Senior Caseworker","PSA Support Officer","PSA Appeals Officer","PSA Personnel Liaison","FA Director","FA Deputy Director","FA Executive","FA Senior Administrator","FA Administrator","FA Moderator","FA Investigator","FA Incident Officer","FA Exploit Response","FA Server Monitor","Application Reviewer","Interview Officer","Quota Reviewer","Activity Reviewer","Records Officer","Audit Officer","Disciplinary Reviewer","Appeals Reviewer","Operations Coordinator","Staff Trainer","Staff Mentor"],
  intelligence: ["I&I Director","I&I Co-Director","I&I Deputy Director","I&I Assistant Director","Senior Investigator","Investigator","Junior Investigator","Intelligence Analyst","Evidence Officer","Case Supervisor","Case Manager","Incident Investigator","Personnel Investigator","Confidential Case Reviewer","Intelligence Trainer","Investigator Trainee","Evidence Reviewer","Records Custodian","Access Auditor","Briefing Officer","Risk Analyst","Operational Liaison","Serious Case Team","Case Review Panel","Investigation Support","Intelligence Support","On-Call Investigator","Restricted Case Access"],
  headquarters: ["Headquarters Director","Deputy Headquarters Director","Headquarters Executive","CR Director","EAT Director","FC Director","C&M Director","Partnership Officer","Community Engagement Officer","Event Coordinator","Shift Coordinator","Competition Coordinator","Operations Coordinator","Inspection Coordinator","Emergency Coordinator","Graphic Designer","Video Producer","Photographer","Press Officer","Media Editor","Department Mentor","Department Trainer","Project Lead","Resource Manager","Meeting Coordinator","Communications Officer","Public Information Officer","HQ Records Officer"],
  standards: ["SSD Director","SSD Co-Director","SSD Deputy Director","SSD Assistant Director","Senior Standards Officer","Standards Officer","Junior Standards Officer","Conduct Investigator","Case Reviewer","Evidence Reviewer","Compliance Officer","Audit Officer","Personnel Standards Officer","Leadership Reviewer","Professional Development Officer","Standards Trainer","Confidential Case Manager","Restricted Case Reviewer","Case Supervisor","Conduct Assessor","Policy Reviewer","Risk Reviewer","Records Custodian","Access Auditor","Referral Officer","Investigation Support","Standards Support","On-Call Reviewer"]
};

function rolesFor(key) {
  if (key === "main") return [...ranks, ...deptRoles(Object.keys(deptNames)), ...mainExtras];
  const codes = key === "admin" ? ["PSA","FA"] :
    key === "intelligence" ? ["I&I"] :
    key === "headquarters" ? ["CR","EAT","FC","C&M"] : key === "sales" ? ["ST"] : ["SSD"];
  return [...ranks, ...deptRoles(codes), ...(extraByServer[key] || [])];
}
module.exports = { ranks, deptNames, channelGroups, privateCodes, rolesFor };
