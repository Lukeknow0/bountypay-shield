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
  };
}
