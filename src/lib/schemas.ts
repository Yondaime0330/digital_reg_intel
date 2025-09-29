import { z } from "zod";

export const leadFormSchema = z.object({
  name: z.string().min(2, {
    message: "Name must be at least 2 characters.",
  }),
  email: z.string().email({
    message: "Please enter a valid email address.",
  }),
  company: z.string().min(2, {
    message: "Company name must be at least 2 characters.",
  }),
  industry: z.string().min(1, {
    message: "Please select an industry.",
  }),
  message: z.string().optional(),
  terms: z.boolean().refine(val => val === true, {
    message: "You must accept the terms and privacy policy."
  }),
});

export type LeadFormValues = z.infer<typeof leadFormSchema>;
