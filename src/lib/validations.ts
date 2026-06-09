import { z } from 'zod';

const blockedDomains = [
  'gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 
  'icloud.com', 'aol.com', 'protonmail.com', 'mail.com', 
  'live.com', 'msn.com', 'rediffmail.com'
];

export const applicationSchema = z.object({
  company: z.string().min(1, 'Company is required'),
  role: z.string().min(1, 'Role is required'),
  date_applied: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
  status: z.enum(['Applied', 'Interview Scheduled', 'Rejected', 'Offer Received']),
  email: z.string().email('Invalid email address').refine(val => {
    const domain = val.split('@')[1];
    return !blockedDomains.includes(domain);
  }, { message: 'Only work or college emails accepted' }),
  job_url: z.string().url('Invalid URL').optional().or(z.literal('')),
});

export type ApplicationFormData = z.infer<typeof applicationSchema>;
