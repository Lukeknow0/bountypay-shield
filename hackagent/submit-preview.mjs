import { PAYMENTS_TRACK_ID } from "./config.mjs";

const payload = {
  project_name: "BountyPay Shield",
  github_url: "https://github.com/Lukeknow0/bountypay-shield",
  project_website: "http://127.0.0.1:5174",
  demo_video_url: "https://youtu.be/TO_BE_ADDED",
  team_size: 1,
  track_id: PAYMENTS_TRACK_ID,
  description:
    "BountyPay Shield is an AI-assisted private bounty payout dApp on Aleo. It helps hackathons, DAOs, and open-source bounty platforms review bounty claims, issue private Aleo receipt records, prevent duplicate payouts, and let contributors selectively prove payment without revealing recipient or amount. The MVP includes a React demo UI, Node.js relayer, and Leo program that creates and consumes private receipt records via leo run.",
};

console.log(JSON.stringify(payload, null, 2));
