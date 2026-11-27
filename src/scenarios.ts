export type Action = {
  label: string;
  icon: "route" | "calendar" | "plane" | "sparkles" | "album" | "clock";
  title: string;
  detail: string;
  success: string;
};
export type Scenario = {
  id: string;
  source: string;
  name: string;
  headline: string;
  description: string;
  prompt: string;
  time: string;
  color: string;
  image?: string;
  imageAlt?: string;
  actions: [Action, Action];
  conversationAction: number;
};
export const scenarios: Scenario[] = [
  {
    id: "morning",
    source: "Calendar",
    name: "A little breathing room",
    headline: "Leave by 8:20",
    description: "Traffic on Market St. Your 9:00 meeting is tight.",
    prompt: "Move to 9:15?",
    time: "MON, OCT 12 · 8:12",
    color: "#f5bd58",
    conversationAction: 1,
    actions: [
      {
        label: "Find faster route",
        icon: "route",
        title: "Take the scenic shortcut?",
        detail: "Via Pine St · 28 min. Arrive at 8:48, with a moment to spare.",
        success: "Your faster route is ready.",
      },
      {
        label: "Move meeting",
        icon: "calendar",
        title: "Move meeting to 9:15?",
        detail:
          "Give yourself 15 more minutes. Your team would receive an updated invitation.",
        success: "Meeting moved to 9:15.",
      },
    ],
  },
  {
    id: "travel",
    source: "Travel",
    name: "The way back home",
    headline: "Time to fly home?",
    description:
      "Your San Francisco trip ends in 3 days. Your return flight isn’t booked.",
    prompt: "Find me a flight home.",
    time: "MON, OCT 12 · 8:12",
    color: "#a5c8cd",
    image:
      "https://images.unsplash.com/photo-1501594907352-04cda38ebc29?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "San Francisco and the Golden Gate Bridge",
    conversationAction: 0,
    actions: [
      {
        label: "Find return flights",
        icon: "plane",
        title: "A little more time in SF?",
        detail:
          "SFO → Paris · Thu, Oct 15 · 18:30. A fictional nonstop option for your return.",
        success: "Flight saved to your shortlist.",
      },
      {
        label: "Plan my return",
        icon: "calendar",
        title: "Make the journey easy?",
        detail:
          "Leave for SFO at 14:30. We’ll add a packing reminder and an airport transfer to your demo plan.",
        success: "Your return plan is ready.",
      },
    ],
  },
  {
    id: "gallery",
    source: "Gallery",
    name: "Keep the good parts",
    headline: "Your trip, in pictures.",
    description: "Your San Francisco highlights are ready.",
    prompt: "Pick my best photos and create an album.",
    time: "MON, OCT 12 · 8:12",
    color: "#e9a08d",
    image:
      "https://images.unsplash.com/photo-1474302770737-173ee21bab63?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "Golden Gate Bridge in warm evening light",
    conversationAction: 1,
    actions: [
      {
        label: "View highlights",
        icon: "sparkles",
        title: "The moments worth keeping.",
        detail:
          "12 favorites, from slow mornings to that last light over the bridge. Open the demo collection.",
        success: "Your highlights are ready to explore.",
      },
      {
        label: "Create album",
        icon: "album",
        title: "Make a little time capsule?",
        detail:
          "12 photos · “A few days in San Francisco”. Your favorites, all in one place.",
        success: "Your San Francisco album is ready.",
      },
    ],
  },
  {
    id: "lunch",
    source: "Calendar",
    name: "Just around the corner",
    headline: "Lunch with Jules",
    description: "Starts in 20 min · 10 min walk away.",
    prompt: "Show me the way.",
    time: "MON, OCT 12 · 12:10",
    color: "#bbbf8c",
    image:
      "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "A warm, sunlit café interior",
    conversationAction: 0,
    actions: [
      {
        label: "Open Maps",
        icon: "route",
        title: "A ten-minute stroll.",
        detail:
          "Walk along Hayes St, then turn right on Octavia. Your table is waiting at the corner café.",
        success: "Your walking route is ready.",
      },
      {
        label: "Remind me later",
        icon: "clock",
        title: "A nudge in 10 minutes?",
        detail: "A reminder at 12:20 gives you just enough time to walk over.",
        success: "Demo reminder set for 12:20.",
      },
    ],
  },
];
