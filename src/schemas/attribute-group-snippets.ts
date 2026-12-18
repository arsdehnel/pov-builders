import { z } from 'zod';
import { requiredString } from './utils';

const snippetText = requiredString('Text').max(60, 'Snippet text must be 60 characters or fewer');

const apiInsertSchema = z.object({
	stanceId: z.string().uuid('stanceId must be a valid UUID'),
	text: snippetText,
});

const apiUpdateSchema = z.object({
	text: snippetText,
});

export const attributeGroupSnippetsSchemas = {
	apiInsert: apiInsertSchema,
	apiUpdate: apiUpdateSchema,
};
