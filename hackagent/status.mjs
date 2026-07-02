import { EVENT_ID, hackagentFetch } from "./config.mjs";

const registration = await hackagentFetch(`/events/${EVENT_ID}/my-registration`);
console.log(JSON.stringify(registration, null, 2));

