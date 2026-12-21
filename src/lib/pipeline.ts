import type {Prospect} from "@/types/command-os";

export const positioning: Record<string, {buyer:string; signal:string; offer:string; topic:string}> = {
  pratapai: {
    buyer:"Founders and operations leads at service firms",
    signal:"Look for a team hiring for repetitive reporting or struggling with slow client follow-up.",
    offer:"a short AI workflow review to identify one manual task worth automating",
    topic:"Show how a consultant turns meeting notes into a follow-up draft, including the human review.",
  },
  codesstellar: {
    buyer:"CTOs, security leaders and compliance leads at growing technology firms",
    signal:"Look for a recent enterprise launch, a compliance initiative or a new security leadership role.",
    offer:"a short conversation about prioritizing their security roadmap",
    topic:"Explain one question a founder should ask their security team before an enterprise launch.",
  },
  synthex: {
    buyer:"Agency owners, marketing leads and SaaS founders",
    signal:"Look for an upcoming launch or a brand posting regularly without a clear call to action.",
    offer:"a quick content review with three ideas for turning interest into inquiries",
    topic:"Turn one customer question into a post, a short clip and an email. Show the first draft.",
  },
  aptushire: {
    buyer:"Heads of talent and hiring managers",
    signal:"Look for teams hiring for several roles at once.",
    offer:"a review of their recruiting workflow",
    topic:"Demonstrate how to draft clear, inclusive job descriptions with AI.",
  },
};

export const pipelineGuide: Record<Prospect["stage"], { action:string; steps:string[]; days:number }> = {
  New: {action:"Check fit", days:0, steps:[
    "Find the decision maker. Save their role, company and profile link.",
    "Write down a recent event that makes your offer relevant.",
    "Check for an existing conversation. Close if the fit is poor or they declined.",
  ]},
  Qualified: {action:"Send an introduction",days:0,steps:[
    "Draft one sentence about the event you noticed.",
    "Offer one useful next step. Read the message back and remove generic claims.",
    "Confirm the recipient, send the message yourself and move to Contacted.",
  ]},
  Contacted: {action:"Check for a reply",days:3,steps:[
    "Check email and DMs. Record the reply or the date of the last message.",
    "If there’s no reply, send one helpful example after three days.",
    "Set a final check for a week later. Close if there is still no interest.",
  ]},
  Replied: {action:"Agree on a call",days:0,steps:[
    "Answer their question. Ask how they handle this today.",
    "Confirm their priority and who owns the decision.",
    "Offer two times for a short call. Save the agreed time in Notes.",
  ]},
  Discovery: {action:"Run discovery",days:1,steps:[
    "Confirm the problem, current cost, desired outcome and timeline.",
    "Ask about budget and who approves the work.",
    "Send a written recap with scope and the agreed next step.",
  ]},
  Proposal: {action:"Review the proposal",days:3,steps:[
    "Send the agreed scope, deliverables, fee and decision date.",
    "Check for open questions on the agreed date.",
    "Record acceptance or the reason for closing the opportunity.",
  ]},
  Won: {action:"Prepare onboarding",days:0,steps:["Confirm the agreement and billing details.","Schedule kickoff and share the onboarding checklist."]},
  Closed: {action:"Record the outcome",days:0,steps:["Record why it closed. Stop outreach and respect contact preferences."]},
};

export function due(lead: Prospect, today: string) {
  return !["Won","Closed"].includes(lead.stage) && (!lead.followUp || lead.followUp <= today);
}

export function suggestedDate(today: string, stage: Prospect["stage"]) {
  if (stage === "Won" || stage === "Closed") return "";
  const day = new Date(today);
  day.setUTCDate(day.getUTCDate() + pipelineGuide[stage].days);
  return day.toISOString().slice(0,10);
}
