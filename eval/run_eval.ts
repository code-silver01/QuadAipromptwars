import dataset from "./dataset.json";
import { analyseScamContent } from "../src/lib/gemini";
import { extractUrlsFromText, inspectUrlsInParallel } from "../src/lib/url-checks";

interface EvalItem {
  id: string;
  label: "scam" | "legitimate";
  category: string;
  text: string;
}

async function main() {
  const items = dataset as EvalItem[];
  let tp = 0;
  let fp = 0;
  let tn = 0;
  let fn = 0;

  const rows: string[] = [
    "| ID | True Label | Predicted Risk | Category | Match |",
    "| --- | --- | --- | --- | --- |",
  ];

  for (const item of items) {
    const urls = extractUrlsFromText(item.text);
    const urlSignals = await inspectUrlsInParallel(urls, item.text);
    const res = await analyseScamContent({
      text: item.text,
      urlSignals,
    });

    const predictedScam = res.risk === "high" || res.risk === "medium";
    const actualScam = item.label === "scam";

    if (actualScam && predictedScam) tp++;
    else if (!actualScam && predictedScam) fp++;
    else if (!actualScam && !predictedScam) tn++;
    else fn++;

    const ok = actualScam === predictedScam ? "PASS" : "MISS";
    rows.push(
      `| ${item.id} | ${item.label} | ${res.risk} | ${item.category} | ${ok} |`
    );
  }

  const precision = tp + fp > 0 ? tp / (tp + fp) : 0;
  const recall = tp + fn > 0 ? tp / (tp + fn) : 0;

  console.log(rows.join("\n"));
  console.log("\n### Summary");
  console.log(`- Total: ${items.length} (15 scams, 10 legitimate)`);
  console.log(`- True Positives: ${tp}, False Negatives: ${fn}`);
  console.log(`- True Negatives: ${tn}, False Positives: ${fp}`);
  console.log(`- Precision: ${(precision * 100).toFixed(1)}%`);
  console.log(`- Recall: ${(recall * 100).toFixed(1)}%`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
