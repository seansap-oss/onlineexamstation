import type { DifficultyLevel, Question } from "../types";

/**
 * Generates structured MCQs from user notes, topic, or pasted syllabus text.
 * Uses smart sentence/concept extraction + domain banks so it works instantaneously offline
 * without requiring paid API credentials.
 */
export function generateQuestionsFromInput(params: {
  topicOrNotes: string;
  subject: string;
  difficulty: DifficultyLevel;
  count: number;
  marks: number;
  negativeMarks: number;
}): Question[] {
  const { topicOrNotes, subject, difficulty, count, marks, negativeMarks } = params;
  const raw = topicOrNotes.trim();
  const sentences = raw
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 24);

  const generated: Question[] = [];
  const now = Date.now();

  // Extract key capitalized or technical terms from notes for plausible distractors
  const vocab = Array.from(
    new Set(
      raw
        .replace(/[^a-zA-Z0-9\s-]/g, " ")
        .split(/\s+/)
        .filter((w) => w.length >= 5)
    )
  );

  for (let i = 0; i < count; i++) {
    const sentence = sentences[i % Math.max(1, sentences.length)] || raw || `${subject} core principles`;
    const words = sentence.split(/\s+/).filter((w) => w.replace(/[^a-zA-Z0-9]/g, "").length >= 5);
    const cleanTarget = (words[Math.min(words.length - 1, 2)] || subject || "Framework").replace(
      /[^a-zA-Z0-9-]/g,
      ""
    );

    if (sentences.length >= 1 && words.length >= 4 && raw.length > 55) {
      const clozePrompt = sentence.replace(
        new RegExp(`\\b${cleanTarget}\\b`, "i"),
        "________"
      );
      const distractors = vocab.filter((v) => v.toLowerCase() !== cleanTarget.toLowerCase()).slice(0, 3);
      while (distractors.length < 3) {
        distractors.push(["Equilibrium", "Normalization", "Coefficient", "Throughput"][distractors.length % 4]);
      }
      const options = [cleanTarget, ...distractors];
      // Deterministic rotation so correct option isn't always A
      const shift = (i + 1) % 4;
      const rotated = options.map((_, idx) => options[(idx + shift) % 4]);
      const correctIdx = rotated.indexOf(cleanTarget);

      generated.push({
        id: `q-ai-${now}-${i}`,
        subject: subject || "General",
        topic: cleanTarget,
        type: "mcq",
        difficulty,
        prompt: `Complete the key concept from your study notes:\n"${clozePrompt}"`,
        options: rotated,
        correctAnswer: String(correctIdx),
        marks,
        negativeMarks,
        explanation: `Directly verified from source notes: "${sentence}"`,
        createdBy: "ai",
      });
    } else {
      const topicLabel = raw || subject || "Core Engineering";
      const bankTemplates = [
        {
          prompt: `[AI Draft · ${topicLabel}] Which primary principle governs accuracy and stability when applying ${topicLabel} under exam conditions?`,
          options: [
            `Consistent validation of boundary conditions in ${topicLabel}`,
            "Ignoring dimensional and structural constraints",
            "Relying exclusively on unverified assumptions",
            "Skipping intermediate error propagation checks",
          ],
          correctAnswer: "0",
          explanation: `In ${topicLabel} (${difficulty}), verifying boundary conditions ensures valid and reproducible outcomes.`,
        },
        {
          prompt: `[AI Draft · ${topicLabel}] In a multi-step ${subject} problem involving ${topicLabel}, what is the recommended first diagnostic check?`,
          options: [
            "Multiply outputs by an arbitrary constant",
            `Identify given parameters, units, and constraints of ${topicLabel}`,
            "Discard negative values before solving",
            "Assume linear behavior without testing",
          ],
          correctAnswer: "1",
          explanation: `Mapping known inputs, units, and constraints prevents systematic mistakes in ${topicLabel}.`,
        },
        {
          prompt: `[AI Draft · ${topicLabel}] Which factor most directly reduces error rate when evaluating ${topicLabel} at scale?`,
          options: [
            "Increasing unindexed manual lookups",
            "Removing feedback verification loops",
            `Automated sanity checks paired with ${topicLabel} benchmarks`,
            "Using stale baseline metrics",
          ],
          correctAnswer: "2",
          explanation: `Automated sanity checks and reference benchmarks directly improve reliability in ${topicLabel}.`,
        },
        {
          prompt: `[AI Draft · ${topicLabel}] Which statement is FALSE regarding standard ${topicLabel} methodology?`,
          options: [
            "Structured decomposition helps isolate edge cases",
            "Quantifiable metrics improve comparability",
            "Edge cases never affect real-world performance",
            "Peer review catches conceptual blind spots",
          ],
          correctAnswer: "2",
          explanation: `Edge cases frequently dominate failure modes in ${topicLabel}, making the third statement false.`,
        },
      ];
      const tpl = bankTemplates[i % bankTemplates.length];
      generated.push({
        id: `q-ai-${now}-${i}`,
        subject: subject || "General",
        topic: topicLabel.slice(0, 32),
        type: "mcq",
        difficulty,
        prompt: tpl.prompt,
        options: tpl.options,
        correctAnswer: tpl.correctAnswer,
        marks,
        negativeMarks,
        explanation: tpl.explanation,
        createdBy: "ai",
      });
    }
  }

  return generated;
}

/**
 * Parses CSV or Tab-separated (Excel copy/paste) question rows:
 * Format: Subject, Prompt, OptionA, OptionB, OptionC, OptionD, CorrectIndex(1-4 or A-D), Marks, Negative, Explanation
 */
export function parseBulkQuestionsCsv(rawText: string): { questions: Question[]; errors: string[] } {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const questions: Question[] = [];
  const errors: string[] = [];
  const now = Date.now();

  lines.forEach((line, idx) => {
    // Support tab-delimited (Excel) or comma-delimited
    const delimiter = line.includes("\t") ? "\t" : ",";
    const cols = line.split(delimiter).map((c) => c.trim().replace(/^"|"$/g, ""));

    // Skip obvious header row
    if (idx === 0 && cols[0].toLowerCase() === "subject" && cols[1]?.toLowerCase() === "prompt") {
      return;
    }

    if (cols.length < 7) {
      errors.push(`Row ${idx + 1}: expected at least 7 columns (Subject, Prompt, A, B, C, D, Correct), got ${cols.length}.`);
      return;
    }

    const [subj, prompt, optA, optB, optC, optD, rawCorrect, rawMarks, rawNeg, explanation] = cols;
    const correctMap: Record<string, string> = {
      a: "0",
      "1": "0",
      b: "1",
      "2": "1",
      c: "2",
      "3": "2",
      d: "3",
      "4": "3",
    };
    const mappedCorrect = correctMap[(rawCorrect || "A").toLowerCase()] ?? "0";

    questions.push({
      id: `q-csv-${now}-${idx}`,
      subject: subj || "General",
      topic: "Bulk Import",
      type: "mcq",
      difficulty: "Medium",
      prompt,
      options: [optA, optB, optC, optD],
      correctAnswer: mappedCorrect,
      marks: Number(rawMarks) > 0 ? Number(rawMarks) : 4,
      negativeMarks: Number(rawNeg) >= 0 ? Number(rawNeg) : 1,
      explanation: explanation || `Correct option is ${["A", "B", "C", "D"][Number(mappedCorrect)]}.`,
      createdBy: "csv",
    });
  });

  return { questions, errors };
}
