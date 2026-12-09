import type { StudyBridge } from "../types";

export function bridgeToMarkdown(bridge: StudyBridge): string {
  const lines: string[] = [
    `# ${bridge.title}`,
    "",
    `**Topic:** ${bridge.topic} | **Level:** ${bridge.targetLevel} | **Language:** ${bridge.language} | **Focus:** ${bridge.focus}`,
    "",
    "## Overview",
    bridge.summary,
    "",
    "## Prerequisite Bridge",
  ];

  bridge.prerequisiteBridge.forEach((item, idx) => {
    lines.push(`### ${idx + 1}. ${item.concept}`);
    lines.push(`- **Why it matters:** ${item.whyItMatters}`);
    lines.push(`- **Quick refresher:** ${item.quickRefresher}`);
    lines.push("");
  });

  lines.push("## Step-by-Step Breakdown");
  bridge.steps.forEach((step) => {
    lines.push(`### Step ${step.stepNumber}: ${step.heading}`);
    lines.push(step.explanation);
    lines.push("");
    lines.push(`> **Example:** ${step.example}`);
    lines.push("");
  });

  lines.push(`## Real-World Analogy: ${bridge.realWorldAnalogy.title}`);
  lines.push(bridge.realWorldAnalogy.analogy);
  lines.push("");
  lines.push(`**How it connects:** ${bridge.realWorldAnalogy.connection}`);
  lines.push("");

  lines.push("## Key Vocabulary");
  bridge.keyTerms.forEach((kt) => {
    lines.push(`- **${kt.term}**: ${kt.definition} *(Usage: ${kt.simpleUsage})*`);
  });
  lines.push("");

  lines.push("## Active Recall Check");
  lines.push(`**Prompt:** ${bridge.checkQuestion.prompt}`);
  lines.push(`- **Hint:** ${bridge.checkQuestion.hint}`);
  lines.push(`- **Sample Answer:** ${bridge.checkQuestion.sampleAnswer}`);
  lines.push("");

  return lines.join("\n");
}

export function downloadBridgeMarkdown(bridge: StudyBridge): void {
  const markdown = bridgeToMarkdown(bridge);
  const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const safeName = (bridge.title || bridge.topic || "edubridge-guide")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);

  const link = document.createElement("a");
  link.href = url;
  link.download = `${safeName || "edubridge-guide"}.md`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
