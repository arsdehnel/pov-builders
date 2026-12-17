import { z } from 'zod';
import { requiredString } from './utils';

const apiInsertSchema = z.object({
	slug: requiredString('Slug', 63),
	name: requiredString('Name', 255),
	order: z.number().int().min(0),
});

const apiUpdateSchema = z.object({
	slug: requiredString('Slug', 63),
	name: requiredString('Name', 255),
	order: z.number().int().min(0),
});

export const attributeGroupsSchemas = {
	apiInsert: apiInsertSchema,
	apiUpdate: apiUpdateSchema,
};
