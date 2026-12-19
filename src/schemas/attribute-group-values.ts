import { z } from 'zod';

const apiInsertSchema = z.object({
	valueId: z.string().uuid('valueId must be a valid UUID'),
});

export const attributeGroupValuesSchemas = {
	apiInsert: apiInsertSchema,
};
