'use server';
/**
 * @fileOverview This file defines a Genkit flow for generating automated refill reminder messages.
 *
 * - automatedRefillReminderGeneration - A function that generates a personalized refill reminder message.
 * - AutomatedRefillReminderGenerationInput - The input type for the automatedRefillReminderGeneration function.
 * - AutomatedRefillReminderGenerationOutput - The return type for the automatedRefillReminderGeneration function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AutomatedRefillReminderGenerationInputSchema = z.object({
  patientName: z.string().describe('The name of the patient.'),
  medicationName: z.string().describe('The name of the medication that is due for refill.'),
  daysUntilRefill: z.number().describe('The number of days until the medication refill is due.'),
  contactPreference: z.enum(['SMS', 'Email']).describe('The patient\'s preferred contact method (SMS or Email).'),
});
export type AutomatedRefillReminderGenerationInput = z.infer<typeof AutomatedRefillReminderGenerationInputSchema>;

const AutomatedRefillReminderGenerationOutputSchema = z.object({
  message: z.string().describe('The personalized refill reminder message.'),
  messageType: z.enum(['SMS', 'Email']).describe('The type of message generated, corresponding to the contact preference.'),
});
export type AutomatedRefillReminderGenerationOutput = z.infer<typeof AutomatedRefillReminderGenerationOutputSchema>;

const generateRefillReminderPrompt = ai.definePrompt({
  name: 'generateRefillReminderPrompt',
  input: {schema: AutomatedRefillReminderGenerationInputSchema},
  output: {schema: AutomatedRefillReminderGenerationOutputSchema},
  prompt: `You are an AI assistant designed to generate concise and personalized medication refill reminders for a pharmacy.
Your goal is to create a message that effectively prompts patients to refill their medication to improve adherence.

Use the following information to compose the reminder:
Patient Name: {{{patientName}}}
Medication: {{{medicationName}}}
Days until refill due: {{{daysUntilRefill}}}
Contact Preference: {{{contactPreference}}}

{{#if (eq contactPreference "SMS")}}
Generate a very concise SMS message (under 160 characters) reminding the patient about their upcoming refill.
The message should start with "Hi {{{patientName}}}, ".
Example SMS format: "Hi John, Your prescription for Ibuprofen is due for refill in 5 days. Please contact us to arrange. Pharmacy Name."
{{else if (eq contactPreference "Email")}}
Generate a professional but friendly email subject and body for a refill reminder.
The subject line should be clear and the email body should address the patient by name, mention the medication, state the days until refill is due, and include a clear call to action.
Example Email format:
Subject: Upcoming Refill for Your Ibuprofen
Hi John,
This is a friendly reminder that your prescription for Ibuprofen is due for refill in approximately 5 days.
Please contact us at [Pharmacy Phone Number] or visit our website at [Pharmacy Website] to arrange your next refill.
Thank you,
[Pharmacy Name]
{{/if}}

Ensure the message is helpful and encourages the patient to take action.
Your response MUST be a JSON object conforming to the AutomatedRefillReminderGenerationOutputSchema.
Make sure the "messageType" field in the output JSON exactly matches the provided "Contact Preference".`,
});

const automatedRefillReminderGenerationFlow = ai.defineFlow(
  {
    name: 'automatedRefillReminderGenerationFlow',
    inputSchema: AutomatedRefillReminderGenerationInputSchema,
    outputSchema: AutomatedRefillReminderGenerationOutputSchema,
  },
  async (input) => {
    const {output} = await generateRefillReminderPrompt(input);
    if (!output) {
      throw new Error('Failed to generate refill reminder message.');
    }
    return output;
  }
);

export async function automatedRefillReminderGeneration(
  input: AutomatedRefillReminderGenerationInput
): Promise<AutomatedRefillReminderGenerationOutput> {
  return automatedRefillReminderGenerationFlow(input);
}
