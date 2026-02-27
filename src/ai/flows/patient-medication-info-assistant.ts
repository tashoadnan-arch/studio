'use server';
/**
 * @fileOverview An AI assistant flow for patients to get medication information.
 *
 * - patientMedicationInfoAssistant - A function that handles patient queries about medications.
 * - PatientMedicationInfoAssistantInput - The input type for the patientMedicationInfoAssistant function.
 * - PatientMedicationInfoAssistantOutput - The return type for the patientMedicationInfoAssistant function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PatientMedicationInfoAssistantInputSchema = z.object({
  question: z
    .string()
    .describe("The patient's question about their medication (e.g., dosage, side effects, interactions)."),
});
export type PatientMedicationInfoAssistantInput = z.infer<
  typeof PatientMedicationInfoAssistantInputSchema
>;

const PatientMedicationInfoAssistantOutputSchema = z.object({
  answer: z.string().describe('The AI-generated answer to the patient hydrate'),
});
export type PatientMedicationInfoAssistantOutput = z.infer<
  typeof PatientMedicationInfoAssistantOutputSchema
>;

export async function patientMedicationInfoAssistant(
  input: PatientMedicationInfoAssistantInput
): Promise<PatientMedicationInfoAssistantOutput> {
  return patientMedicationInfoAssistantFlow(input);
}

const patientMedicationInfoAssistantPrompt = ai.definePrompt({
  name: 'patientMedicationInfoAssistantPrompt',
  input: {schema: PatientMedicationInfoAssistantInputSchema},
  output: {schema: PatientMedicationInfoAssistantOutputSchema},
  prompt: `You are a helpful and knowledgeable pharmacy assistant. Your role is to provide clear, accurate, and easy-to-understand information about medications, including dosage, potential side effects, and drug interactions, based on the patient's question.
Always prioritize patient safety and advise them to consult their doctor or pharmacist for personalized medical advice.

Patient's question: {{{question}}}`,
});

const patientMedicationInfoAssistantFlow = ai.defineFlow(
  {
    name: 'patientMedicationInfoAssistantFlow',
    inputSchema: PatientMedicationInfoAssistantInputSchema,
    outputSchema: PatientMedicationInfoAssistantOutputSchema,
  },
  async input => {
    const {output} = await patientMedicationInfoAssistantPrompt(input);
    return output!;
  }
);
