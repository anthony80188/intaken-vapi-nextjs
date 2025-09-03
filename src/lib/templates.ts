import type { IntakeTemplate } from "./schemas";

export const templates: IntakeTemplate[] = [
  {
    id: "general-intake",
    name: "General Intake",
    description:
      "Standard intake covering personal information, primary concerns, background context, and next steps.",
    sections: [
      {
        id: "personal-info",
        label: "Personal Information",
        description: "Name, contact details, and basic demographics",
        required: true,
        order: 1,
      },
      {
        id: "primary-concern",
        label: "Primary Concern",
        description:
          "The main reason for this session and what the participant hopes to address",
        required: true,
        order: 2,
      },
      {
        id: "background",
        label: "Background & History",
        description: "Relevant background, prior experiences, and context",
        required: true,
        order: 3,
      },
      {
        id: "current-situation",
        label: "Current Situation",
        description: "Present circumstances, recent changes, or ongoing factors",
        required: true,
        order: 4,
      },
      {
        id: "goals",
        label: "Goals & Expectations",
        description: "What outcomes the participant is looking for",
        required: false,
        order: 5,
      },
      {
        id: "additional-notes",
        label: "Additional Notes",
        description: "Anything else the participant wants to share",
        required: false,
        order: 6,
      },
    ],
  },
  {
    id: "consultation-prep",
    name: "Consultation Prep",
    description:
      "Pre-consultation questionnaire to gather context before a scheduled meeting or assessment.",
    sections: [
      {
        id: "intro",
        label: "Introduction & Purpose",
        description: "Why the consultation was scheduled and what to expect",
        required: true,
        order: 1,
      },
      {
        id: "key-questions",
        label: "Key Questions",
        description: "Primary questions or topics the participant wants to cover",
        required: true,
        order: 2,
      },
      {
        id: "relevant-documents",
        label: "Relevant Documents & References",
        description: "Any materials, records, or references to bring up",
        required: false,
        order: 3,
      },
      {
        id: "constraints",
        label: "Constraints & Preferences",
        description: "Time, budget, or other constraints to keep in mind",
        required: true,
        order: 4,
      },
      {
        id: "follow-up",
        label: "Follow-Up Plan",
        description: "Preferred next steps and communication preferences",
        required: false,
        order: 5,
      },
    ],
  },
];

export function getTemplate(id: string): IntakeTemplate | undefined {
  return templates.find((t) => t.id === id);
}
