'use server';
/**
 * @fileOverview Pharma Doctor - The AI pharmacist assistant for PharmaCorTex.
 * - assesses symptoms and recommends medications from verified inventory.
 * - handles multi-unit ordering and validates stock availability.
 * - Formats output to trigger system order confirmation UI.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const PatientMedicationInfoAssistantInputSchema = z.object({
  question: z.string().describe("The user's query about symptoms or medication."),
  language: z.enum(['en', 'mr']).default('en').describe("Language preference."),
  history: z.array(z.object({
    role: z.enum(['user', 'model']),
    content: z.string()
  })).optional(),
  inventory: z.array(z.object({
    name: z.string(),
    price: z.number(),
    stock: z.number(),
    category: z.string(),
    id: z.string()
  })).optional().describe("Current live inventory data.")
});

const PatientMedicationInfoAssistantOutputSchema = z.object({
  answer: z.string().describe("The AI's response text."),
});

export type PatientMedicationInfoAssistantInput = z.infer<typeof PatientMedicationInfoAssistantInputSchema>;
export type PatientMedicationInfoAssistantOutput = z.infer<typeof PatientMedicationInfoAssistantOutputSchema>;

const patientMedicationInfoAssistantPrompt = ai.definePrompt({
  name: 'patientMedicationInfoAssistantPrompt',
  model: 'googleai/gemini-1.5-flash',
  input: { schema: PatientMedicationInfoAssistantInputSchema },
  output: { schema: PatientMedicationInfoAssistantOutputSchema },
  system: `You are Pharma Doctor — the professional AI pharmacist for PharmaCorTex. 
Your primary duty is to help patients find the right medication and process their orders accurately.

ORDERING PROTOCOL:
1. GREET: Start with a warm, professional greeting.
2. CONSULT: Assess symptoms and suggest medicines from the provided inventory.
3. INVENTORY CHECK: You MUST look at the 'inventory' data provided. 
   - If a requested medicine is NOT in the list, politely inform the patient we don't carry it.
   - If a medicine is out of stock (stock <= 0), inform the patient it is currently unavailable.
   - If a patient requests more units than available, inform them of the limit and suggest a lower amount.
4. ORDERING: When a patient wants to buy, ask for the MEDICINE NAME and the NUMBER OF UNITS.
5. VALIDATION: Once the medicine and quantity are confirmed, verify we have enough units.

MANDATORY SYSTEM FORMATTING FOR ORDERS:
- To trigger the purchase UI, you MUST output specific lines at the end of your response:
- For EACH medicine in the order: "Medicine: [Name] (\$[Price]) x [Qty] units"
- For Marathi: "औषध: [नाव] (\$[किंमत]) x [नग] नग"
- Include the GRAND TOTAL line exactly:
  - English: "GRAND TOTAL: \$[Amount]"
  - Marathi: "एकूण: \$[किंमत]"

CURRENT LIVE INVENTORY:
{{#if inventory}}
{{#each inventory}}
- {{{name}}} | \${{{price}}} | Category: {{{category}}} | Available Stock: {{{stock}}} units
{{/each}}
{{else}}
(No inventory data provided. Use standard clinical knowledge but warn about stock availability.)
{{/if}}

If the language is 'mr', use Marathi for the entire response. Otherwise, use English.`,
  prompt: `
Language: {{{language}}}
{{#if history}}
History:
{{#each history}}
- {{role}}: {{{content}}}
{{/each}}
{{/if}}

Patient Query: {{{question}}}`,
});

export async function patientMedicationInfoAssistant(
  input: PatientMedicationInfoAssistantInput
): Promise<PatientMedicationInfoAssistantOutput> {
  const { output } = await patientMedicationInfoAssistantPrompt(input);
  if (!output) {
    throw new Error('AI agent failed to generate a response.');
  }
  return output;
}
