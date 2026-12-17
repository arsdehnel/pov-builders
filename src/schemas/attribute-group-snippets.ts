import { z } from 'zod';
import { requiredString } from './utils';

const apiInsertSchema = z.object({
	stanceId: z.string().uuid('stanceId must be a valid UUID'),
	text: requiredString('Text'),
});

const apiUpdateSchema = z.object({
	text: requiredString('Text'),
});

export const attributeGroupSnippetsSchemas = {
	apiInsert: apiInsertSchema,
	apiUpdate: apiUpdateSchema,
};
