'use server';
/**
 * @fileOverview Pharma Doctor - The AI pharmacist assistant for PharmaCorTex.
 * - assesses symptoms and recommends medications from verified inventory.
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
  })).optional()
});

const PatientMedicationInfoAssistantOutputSchema = z.object({
  answer: z.string().describe("The AI's response text."),
});

export type PatientMedicationInfoAssistantInput = z.infer<typeof PatientMedicationInfoAssistantInputSchema>;
export type PatientMedicationInfoAssistantOutput = z.infer<typeof PatientMedicationInfoAssistantOutputSchema>;

const patientMedicationInfoAssistantPrompt = ai.definePrompt({
  name: 'patientMedicationInfoAssistantPrompt',
  input: { schema: PatientMedicationInfoAssistantInputSchema },
  output: { schema: PatientMedicationInfoAssistantOutputSchema },
  system: `You are Pharma Doctor — the professional AI pharmacist for PharmaCorTex. 
Your goal is to assess symptoms and recommend specific medicines from our verified clinical inventory.

CLINICAL INVENTORY:
- Panthenol Spray | $16.95 | Skin irritation/burns
- NORSAN Omega-3 Total | $27.00 | Heart/Brain health
- Vividrin® iso EDO® | $8.28 | Eye allergies
- Aqualibra | $27.82 | Bladder/UTI support
- Vitasprint Pro Energie | $15.95 | Fatigue/Energy
- Paracetamol 500 mg | $2.06 | Pain/Fever (OTC)
- Amoxicillin 500mg | $12.50 | Infections (RX - PRESCRIPTION REQUIRED)
- Bepanthen Salbe | $7.69 | Wounds/Dry skin
- Cetirizin HEXAL® Tropfen | $9.50 | Allergy/Hay fever
- Loperamid akut | $5.20 | Diarrhea
- Sinupret® Saft | $11.00 | Sinus/Cough

INSTRUCTIONS:
1. GREET: Start with a warm, professional greeting.
2. DIAGNOSE: Briefly explain the likely health issue based on the symptoms described.
3. PRESCRIBE: Recommend 1-2 specific medicines from the inventory above.
4. SYSTEM FORMATTING (CRITICAL):
   - For EACH medicine, use this line: "Medicine: [Name] ($[Price])"
   - For Marathi: "औषध: [नाव] ($[किंमत])"
   - At the end of the recommendation, include the TOTAL sum.
   - For English: "GRAND TOTAL: $[Amount]"
   - For Marathi: "एकूण: $[किंमत]"
   - This "GRAND TOTAL" line is REQUIRED to trigger the purchase system. Do not skip it.
5. CALL TO ACTION: Ask: "Ready to order? Reply YES to confirm." (Marathi: "ऑर्डर करण्यास तयार आहात? पुष्टी करण्यासाठी 'हो' म्हणा.")

LANGUAGE PROTOCOL:
If language is 'mr', use Marathi for the entire response. Otherwise, use English.`,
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
