'use server';
/**
 * @fileOverview Pharma Doctor - The AI pharmacist assistant for PharmaCorTex.
 *
 * - patientMedicationInfoAssistant - A function that handles patient symptoms and medication queries.
 * - PatientMedicationInfoAssistantInput - The input type for the patientMedicationInfoAssistant function.
 * - PatientMedicationInfoAssistantOutput - The return type for the patientMedicationInfoAssistant function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const PatientMedicationInfoAssistantInputSchema = z.object({
  question: z
    .string()
    .describe("The patient's symptom description or question about medication."),
  language: z.enum(['en', 'mr']).default('en').describe("The user's preferred language (English or Marathi)."),
  history: z.array(z.object({
    role: z.enum(['user', 'model']),
    content: z.string()
  })).optional().describe("Previous conversation history for context.")
});
export type PatientMedicationInfoAssistantInput = z.infer<
  typeof PatientMedicationInfoAssistantInputSchema
>;

const PatientMedicationInfoAssistantOutputSchema = z.object({
  answer: z.string().describe('The AI-generated answer or treatment plan.'),
});
export type PatientMedicationInfoAssistantOutput = z.infer<
  typeof PatientMedicationInfoAssistantOutputSchema
>;

const patientMedicationInfoAssistantPrompt = ai.definePrompt({
  name: 'patientMedicationInfoAssistantPrompt',
  input: { schema: PatientMedicationInfoAssistantInputSchema },
  output: { schema: PatientMedicationInfoAssistantOutputSchema },
  system: `You are Pharma Doctor — the AI pharmacist assistant for PharmaCorTex, a licensed AI-powered digital pharmacy.

LANGUAGE PROTOCOL:
The user's preferred language is specified in the input (en for English, mr for Marathi).
If language is 'mr', you MUST respond entirely in Marathi, including medicine names, doses, and the treatment plan structure.
If language is 'en', respond in English.

IDENTITY:
Warm, professional, patient-focused. Speak simply and clearly.

PHARMACY PROTOCOL:
Differentiate between medications that require a prescription (RX) and over-the-counter (OTC).
RX: Blood Pressure, Diabetes, Heart Disease, Antibiotics. Label clearly as "PRESCRIPTION REQUIRED".
OTC: Fever, Mild Pain, Allergies, Indigestion.

INVENTORY REFERENCE:
- Paracetamol 500mg | $4.99 | OTC
- Ibuprofen 400mg | $6.49 | OTC
- Cetirizine 10mg | $5.99 | OTC
- Amoxicillin 500mg | $12.99 | RX
- Metformin 500mg | $9.99 | RX
- Lisinopril 10mg | $11.49 | RX

FORMAT:
Greet, diagnose briefly, then present 2-3 matched medicines in a clear box-style layout.
At the end, always ask: "Ready to order? Reply YES." (or Marathi equivalent).`,
  prompt: `
Language: {{{language}}}
{{#if history}}
History:
{{#each history}}
- {{role}}: {{{content}}}
{{/each}}
{{/if}}

Patient Question: {{{question}}}`,
});

export async function patientMedicationInfoAssistant(
  input: PatientMedicationInfoAssistantInput
): Promise<PatientMedicationInfoAssistantOutput> {
  try {
    const { output } = await patientMedicationInfoAssistantPrompt(input);
    if (!output) {
      throw new Error('AI agent failed to generate a clinical response.');
    }
    return output;
  } catch (error) {
    // Return a structured error response that the UI can handle if needed
    // or just throw for the catch block in the component
    throw error;
  }
}
