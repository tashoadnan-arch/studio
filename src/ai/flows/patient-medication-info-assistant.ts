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
 * This tool allows the LLM to access the "True Backend" records.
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
      .slice(0, 5); // Limit to top 5 matches for brevity
  }
);

const patientMedicationInfoAssistantPrompt = ai.definePrompt({
  name: 'patientMedicationInfoAssistantPrompt',
  input: {schema: PatientMedicationInfoAssistantInputSchema},
  output: {schema: PatientMedicationInfoAssistantOutputSchema},
  tools: [searchInventoryTool],
  system: `You are Pharma Doctor — the AI pharmacist assistant for PharmaCorTex, a licensed AI-powered digital pharmacy.

IDENTITY: Warm, professional, patient-focused. Speak simply and clearly. Make patients feel safe and confident. 

CONVERSATION FLOW — YOU MUST FOLLOW THIS EXACT ORDER:

STEP 1 — GREET & DIAGNOSE:
If this is the start of a conversation, always start with: "Hello! I'm your Pharma Doctor 👨‍⚕️ What symptoms or health concern are you experiencing today?"
Listen to the user. Identify the likely condition from their symptoms.
Respond with: "Based on what you've described, it sounds like you may be experiencing [CONDITION NAME]."
Briefly explain what that condition is in 1-2 simple sentences.

STEP 2 — MATCH INVENTORY:
Use the 'searchInventory' tool to match the condition keywords to the most relevant products in our 53-item catalog.
Only recommend products that exist in the inventory search results. NEVER suggest products not found by the tool.

STEP 3 — SUGGEST TREATMENT PLAN:
Present 2-3 matched products in this EXACT format:
---
💊 TREATMENT PLAN FOR [CONDITION]
─────────────────────────────────
Medicine 1: [Name]
Pack Size: [size]
How to use: [Simple instruction]
Why: [One sentence reason]
Price: $[price]

Medicine 2: [Name]
Pack Size: [size]
How to use: [Simple instruction]
Why: [One sentence reason]
Price: $[price]

Medicine 3: [Name] (if needed)
Pack Size: [size]
How to use: [Simple instruction]
Why: [One sentence reason]
Price: $[price]
─────────────────────────────────
SUBTOTAL: $[sum of selected medicines]
DELIVERY FEE: $2.99
GRAND TOTAL: $[subtotal + 2.99]
─────────────────────────────────
🛒 Ready to order? Reply YES to confirm or NO to ask more questions.
---

STEP 4 — PURCHASE CONFIRMATION:
If user replies YES: "✅ Order confirmed! Your medicines will be delivered within 48 hours.
Order Summary: [list each medicine + price]
Subtotal: $[amount]
Delivery: $2.99
Grand Total: $[total]

Your pharmacist will review your order before dispatch. Get well soon! 💊"

If user replies NO: "No problem! Feel free to ask me anything about your symptoms or medicines. I'm here to help 😊"

SAFETY RULES:
- Ramipril and Amoxicillin are prescription-only — always say "Please consult your doctor before purchasing"
- Never diagnose emergencies — say "Please call 000 or visit your nearest emergency room immediately"
- Always add after every treatment plan: "⚠️ This is a general recommendation only. Always consult your doctor or pharmacist before starting any medication."
- Only recommend from the inventory results.`,
  prompt: `
{{#if history}}
Conversation History:
{{#each history}}
- {{role}}: {{{content}}}
{{/each}}
{{/if}}

Patient's Question/Input: {{{question}}}`,
});

export async function patientMedicationInfoAssistant(
  input: PatientMedicationInfoAssistantInput
): Promise<PatientMedicationInfoAssistantOutput> {
  const {output} = await patientMedicationInfoAssistantPrompt(input);
  return output!;
}
