import type { BrandId, Channel, DailyTask } from "@/types/command-os";

interface Guide {
  title: string;
  channel: Channel;
  minutes: number;
  sales?: boolean;
  steps: string[];
}

export const guides: Record<string, Guide> = {
  x: {
    title: "Write and publish a post on X", channel: "X", minutes: 6,
    steps: [
      "Switch to the brand’s X profile. Check yesterday’s replies for a customer question.",
      "Pick one question. Write the first line in the customer’s own words.",
      "Give one practical answer and an example from your product.",
      "Add a screenshot if it makes the answer clearer. Hide private details.",
      "End with a question a potential customer can answer. Read it aloud and publish.",
      "Save the post link in Notes. Return later to answer replies.",
    ],
  },
  linkedin: {
    title: "Write and publish a LinkedIn post", channel: "LinkedIn", minutes: 8,
    steps: [
      "Open the right LinkedIn profile or company page.",
      "Choose a customer problem and one lesson from this week’s work.",
      "Write a first line that names the problem and who faces it.",
      "Explain what you tried, what changed and one thing readers can do today.",
      "Attach a relevant screenshot or record a short walkthrough. Check the preview.",
      "Ask one specific question. Proofread and publish.",
      "Paste the link in Notes and revisit the comments later today.",
    ],
  },
  community: {
    title: "Reply to comments and mentions on X", channel: "X", minutes: 5,
    steps: [
      "Open X notifications and check mentions, quotes and recent posts.",
      "Answer unanswered questions first. Include a specific example.",
      "Search for one phrase customers use to describe their problem.",
      "Add useful replies to three relevant conversations without pitching.",
      "Save a recurring question in Content studio. Add anyone asking about buying to Leads.",
    ],
  },
  network: {
    title: "Engage with your LinkedIn network", channel: "LinkedIn", minutes: 5,
    steps: [
      "Check notifications and reply to each unanswered comment.",
      "Find two posts by people in your target audience.",
      "Leave a specific example or a helpful question on each.",
      "Save a promising conversation in Leads with a next step.",
    ],
  },
  video: {
    title: "Record a short video", channel: "Video", minutes: 12,
    steps: [
      "Choose one workflow that solves a customer problem.",
      "Write a short opening line. Plan a before, a demo and a result.",
      "Turn off notifications, hide private tabs and test the microphone.",
      "Record a 30–60 second take. Show the result on screen.",
      "Watch it with sound. Trim pauses and check captions.",
      "Save the clip with the brand and topic in its name. Queue it in Content studio.",
    ],
  },
  messages: {
    title: "Check and reply to DMs", channel: "X", minutes: 4, sales: true,
    steps: [
      "Open the brand inbox and check message requests.",
      "Read the full thread before replying. Answer the question directly.",
      "Ask one follow-up about their goal or current process.",
      "If they want help, agree on a next step and record it in Leads.",
    ],
  },
  inbox: {
    title: "Check email and follow up with leads", channel: "Email", minutes: 5, sales: true,
    steps: [
      "Open the brand inbox. Check unread mail and replies to previous outreach.",
      "Answer customer questions and send any resources you promised.",
      "Review follow-ups due in Leads. Skip anyone who declined.",
      "Draft a short reply that refers to the last conversation and offers one next step.",
      "Check names, links and recipients before sending. Update the lead’s stage and follow-up date.",
    ],
  },
  prospect: {
    title: "Find new leads on LinkedIn", channel: "LinkedIn", minutes: 7, sales: true,
    steps: [
      "Check LinkedIn messages and requests. Reply to warm conversations first.",
      "Search for two people matching the target role and company size in your brand playbook.",
      "Read their profiles and latest posts. Find a genuine reason to talk.",
      "Save each name, company, profile link and relevant detail in Leads.",
      "Write a personal introduction based on that detail. Ask one short question.",
      "Review and send each message individually. Set the next follow-up date in Leads.",
    ],
  },
  email: {
    title: "Draft personalized outreach emails", channel: "Email", minutes: 6, sales: true,
    steps: [
      "Select one qualified lead and review their last interaction.",
      "Confirm the contact details, role and one current business priority.",
      "Draft a short subject line that names that priority.",
      "Open with a specific observation. Offer a useful example, then ask a single question.",
      "Save the draft in Notes or your mail app. Double-check the name, company and links.",
      "Send when ready and record the date and next action in Leads.",
    ],
  },
  review: {
    title: "Review reach and save content ideas", channel: "X", minutes: 5,
    steps: [
      "Open yesterday’s posts. Note views, meaningful replies and new inquiries.",
      "Record which topic brought the most relevant conversations in Notes.",
      "Turn one question into tomorrow’s post idea in Content studio.",
    ],
  },
};

export const starter = ["x", "linkedin", "community", "inbox", "prospect"];

export function makeRoutines(brand: BrandId, keys: string[]): DailyTask[] {
  return keys.map((key, index) => {
    const guide = guides[key];
    return {
      id: `routine-${brand}-${key}`, title: guide.title, brand,
      account: "brand-account", block: guide.sales ? "outreach-leads" : "radar-create",
      durationMin: guide.minutes, isNonNegotiable: index === 0, completed: false,
      scheduledDate: "", channel: guide.channel, steps: guide.steps, checked: [],
    };
  });
}

export function defaultRoutines() {
  return [
    ...makeRoutines("pratapai", ["linkedin", "community", "video", "prospect", "inbox"]),
    ...makeRoutines("codesstellar", ["linkedin", "community", "review", "messages", "email"]),
    ...makeRoutines("synthex", ["x", "network", "review", "messages", "inbox"]),
    ...makeRoutines("aptushire", ["linkedin", "network", "prospect", "inbox"]),
  ];
}

export function dailyTasks(routines: DailyTask[], date: string): DailyTask[] {
  return routines.map(r => ({
    ...r, routineId: r.id, id: `${r.id}-${date}`, scheduledDate: date, checked: [],
    completed: false, completedAt: undefined, notes: undefined,
  }));
}

export function isSales(task: DailyTask) {
  return task.block === "outreach-leads";
}
