import type { IntakeSection, TranscriptEntry } from "./schemas";

/**
 * Simple keyword-based section extraction from transcript.
 *
 * This is intentionally lightweight — replace with LLM-based extraction
 * for production use. It scans assistant messages to detect which section
 * is being discussed, then assigns the following user response as content.
 */

interface SectionKeywords {
  sectionId: string;
  /** Keywords the assistant might use when asking about this section */
  triggers: string[];
}

/**
 * Build trigger keywords from section definitions.
 * Uses the section label and description words as triggers.
 */
export function buildSectionKeywords(
  sections: IntakeSection[]
): SectionKeywords[] {
  return sections.map((s) => {
    const words = `${s.label} ${s.description}`.toLowerCase().split(/\s+/);
    // Use meaningful words (>3 chars) as triggers
    const triggers = [...new Set(words.filter((w) => w.length > 3))];
    return { sectionId: s.id, triggers };
  });
}

/**
 * Given the full transcript and section definitions, determine which
 * sections have been addressed and extract content.
 *
 * Logic:
 * - Walk through transcript sequentially
 * - When an assistant message matches a section's keywords, mark that section as "current"
 * - The next user message(s) become that section's extracted content
 * - A section with any content is marked "complete"
 * - Sections with no content remain "pending"
 */
export function extractSectionsFromTranscript(
  entries: TranscriptEntry[],
  sections: IntakeSection[],
  keywords: SectionKeywords[]
): IntakeSection[] {
  // Track which section is currently being discussed
  let currentSectionId: string | null = null;
  const sectionContent: Record<string, string[]> = {};

  // Initialize
  for (const s of sections) {
    sectionContent[s.id] = [];
  }

  for (const entry of entries) {
    if (entry.role === "assistant") {
      // Check which section this assistant message is about
      const text = entry.text.toLowerCase();
      let bestMatch: string | null = null;
      let bestScore = 0;

      for (const kw of keywords) {
        const score = kw.triggers.filter((t) => text.includes(t)).length;
        if (score > bestScore) {
          bestScore = score;
          bestMatch = kw.sectionId;
        }
      }

      if (bestMatch && bestScore >= 2) {
        currentSectionId = bestMatch;
      }
    } else if (entry.role === "user" && currentSectionId) {
      // Append user response to current section
      sectionContent[currentSectionId].push(entry.text);
    }
  }

  // If no keyword matching worked, fall back to sequential assignment:
  // assign user responses to sections in order
  const hasAnyContent = Object.values(sectionContent).some(
    (c) => c.length > 0
  );
  if (!hasAnyContent && entries.length > 0) {
    let sectionIdx = 0;
    for (const entry of entries) {
      if (entry.role === "user" && sectionIdx < sections.length) {
        sectionContent[sections[sectionIdx].id].push(entry.text);
        sectionIdx++;
      }
    }
  }

  // Build updated sections
  return sections.map((s) => {
    const content = sectionContent[s.id];
    const hasContent = content && content.length > 0;
    const extractedContent = hasContent ? content.join("\n\n") : s.extractedContent;
    const status = hasContent
      ? "complete"
      : s.status === "pending"
        ? "pending"
        : s.status;

    return {
      ...s,
      extractedContent,
      status,
    };
  });
}
