import { z } from 'zod';
import { requiredString } from './utils';

const apiInsertSchema = z.object({
	subdomain: requiredString('Subdomain', 20),
	title: requiredString('Title', 100),
	description: z.string().nullable().optional(),
});

const apiUpdateSchema = z.object({
	subdomain: requiredString('Subdomain', 20),
	title: requiredString('Title', 100).optional(),
	description: z.string().nullable().optional(),
});

export const topicsSchemas = {
	apiInsert: apiInsertSchema,
	apiUpdate: apiUpdateSchema,
};
