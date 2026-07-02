export function createMockReview(claim) {
  const hasTests = /test|spec|coverage/i.test(
    `${claim.description || ""} ${claim.prUrl || ""}`,
  );
  const hasDemo = /demo|deploy|preview/i.test(claim.description || "");
  const alignmentScore = hasTests && hasDemo ? 94 : hasTests ? 88 : 82;

  return {
    claimId: claim.id,
    alignmentScore,
    duplicateRisk: "low",
    recommendedAmount: Number(claim.amount || 500),
    summary:
      "The submission matches the requested payout workflow and provides enough implementation evidence for admin review.",
    risks: [
      hasTests ? "Test evidence is present." : "Test evidence should be attached before final payout.",
      hasDemo ? "Live demo is attached." : "Deployment URL is missing; admin should verify locally.",
    ],
    source: "mock",
  };
}

export async function createReview(claim) {
  const openRouterKey = process.env.OPENROUTER_API_KEY;
  const openAiKey = process.env.OPENAI_API_KEY;

  if (!openRouterKey && !openAiKey) return createMockReview(claim);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const review = openRouterKey
      ? await callOpenRouter(claim, openRouterKey, controller.signal)
      : await callOpenAI(claim, openAiKey, controller.signal);
    clearTimeout(timeout);
    return {
      ...review,
      claimId: claim.id,
      recommendedAmount: Number(review.recommendedAmount || claim.amount || 500),
      risks: Array.isArray(review.risks) ? review.risks : [String(review.risks || "No risks listed.")],
      source: openRouterKey ? "openrouter" : "openai",
    };
  } catch {
    clearTimeout(timeout);
    return createMockReview(claim);
  }
}

async function callOpenRouter(claim, apiKey, signal) {
  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    signal,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "https://github.com/Lukeknow0/bountypay-shield",
      "X-Title": "BountyPay Shield",
    },
    body: JSON.stringify({
      model: process.env.OPENROUTER_MODEL || "openai/gpt-4.1-mini",
      messages: reviewMessages(claim),
      response_format: { type: "json_object" },
      temperature: 0.2,
    }),
  });
  if (!response.ok) throw new Error(await response.text());
  const data = await response.json();
  return JSON.parse(data.choices[0].message.content);
}

async function callOpenAI(claim, apiKey, signal) {
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    signal,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
      messages: reviewMessages(claim),
      response_format: { type: "json_object" },
      temperature: 0.2,
    }),
  });
  if (!response.ok) throw new Error(await response.text());
  const data = await response.json();
  return JSON.parse(data.choices[0].message.content);
}

function reviewMessages(claim) {
  return [
    {
      role: "system",
      content:
        "You review hackathon bounty claims. Return strict JSON only with alignmentScore, duplicateRisk, recommendedAmount, summary, risks.",
    },
    {
      role: "user",
      content: JSON.stringify({
        title: claim.title,
        prUrl: claim.prUrl,
        contributor: claim.contributor,
        description: claim.description,
        requestedAmount: claim.amount,
        schema: {
          alignmentScore: "0-100 integer",
          duplicateRisk: "low | medium | high",
          recommendedAmount: "number in USD",
          summary: "one sentence",
          risks: ["short strings"],
        },
      }),
    },
  ];
}
