import { z } from 'zod';
import { requiredString } from './utils';

const apiInsertSchema = z.object({
	slug: requiredString('Slug', 63),
	label: requiredString('Label', 255),
	description: requiredString('Description'),
	order: z.number().int().min(0),
});

const apiUpdateSchema = z.object({
	slug: requiredString('Slug', 63),
	label: requiredString('Label', 255),
	description: requiredString('Description'),
	order: z.number().int().min(0),
});

export const valuesSchemas = {
	apiInsert: apiInsertSchema,
	apiUpdate: apiUpdateSchema,
};
