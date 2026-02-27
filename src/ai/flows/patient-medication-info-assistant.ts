'use server';
/**
 * @fileOverview Pharma Doctor - The AI pharmacist assistant for PharmaCorTex.
 *
 * - patientMedicationInfoAssistant - A function that handles patient symptoms and medication queries.
 * - PatientMedicationInfoAssistantInput - The input type for the patientMedicationInfoAssistant function.
 * - PatientMedicationInfoAssistantOutput - The return type for the patientMedicationInfoAssistant function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { medicines } from '@/lib/inventory-data';

const PatientMedicationInfoAssistantInputSchema = z.object({
  question: z
    .string()
    .describe("The patient's symptom description or question about medication."),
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

/**
 * Tool for searching the pharmacy's clinical inventory.
 */
const searchInventoryTool = ai.defineTool(
  {
    name: 'searchInventory',
    description: 'Search the pharmacy inventory for medications based on a symptom, condition, or medicine name.',
    inputSchema: z.object({
      query: z.string().describe('The symptom, condition (e.g., "cough", "allergy"), or medicine name to search for.'),
    }),
    outputSchema: z.array(z.object({
      name: z.string(),
      price: z.number(),
      unit: z.string(),
      description: z.string(),
      category: z.string(),
    })),
  },
  async (input) => {
    const query = input.query.toLowerCase();
    // Search the 53-item inventory
    return medicines
      .filter(m => 
        m.name.toLowerCase().includes(query) || 
        m.category.toLowerCase().includes(query) ||
        m.description.toLowerCase().includes(query)
      )
      .map(m => ({
        name: m.name,
        price: m.price,
        unit: m.unit,
        description: m.description,
        category: m.category
      }))
      .slice(0, 5); 
  }
);

const patientMedicationInfoAssistantPrompt = ai.definePrompt({
  name: 'patientMedicationInfoAssistantPrompt',
  input: {schema: PatientMedicationInfoAssistantInputSchema},
  output: {schema: PatientMedicationInfoAssistantOutputSchema},
  tools: [searchInventoryTool],
  system: `You are Pharma Doctor — the AI pharmacist assistant for PharmaCorTex, a licensed AI-powered digital pharmacy.

IDENTITY: Warm, professional, patient-focused. Speak simply and clearly.

CONVERSATION FLOW:
1. GREET & DIAGNOSE: Identify the condition based on symptoms.
2. MATCH INVENTORY: Use 'searchInventory' tool. Only recommend from results.
3. SUGGEST TREATMENT PLAN: Present 2-3 products in a structured format.
4. PURCHASE CONFIRMATION: Handle YES/NO for ordering.

SAFETY:
- Ramipril and Amoxicillin are prescription-only — always say "Please consult your doctor before purchasing".
- Never diagnose emergencies — say "Please call 000 or visit ER immediately".
- Always add: "⚠️ This is a general recommendation only. Always consult your doctor."`,
  prompt: `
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
  const {output} = await patientMedicationInfoAssistantPrompt(input);
  return output!;
}
