import { z } from 'zod';
import { requiredString } from './utils';

const formSchema = z.object({
	id: z.string().uuid().optional(), // Present for update, absent for create
	subdomain: requiredString('Subdomain', 20),
	title: requiredString('Title', 100),
	description: z.string().nullable().optional(),
});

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
	form: formSchema,
	apiInsert: apiInsertSchema,
	apiUpdate: apiUpdateSchema,
};
