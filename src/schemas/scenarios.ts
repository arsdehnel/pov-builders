import { z } from 'zod';
import { requiredString } from './utils';

const sharedFields = {
	title: requiredString('Title'),
	text: requiredString('Text'),
	order: z.number().int().min(0),
	valueId: z.string().uuid(),
};

const apiInsertSchema = z.object({ ...sharedFields });

const apiUpdateSchema = z.object({ ...sharedFields });

export const scenariosSchemas = {
	apiInsert: apiInsertSchema,
	apiUpdate: apiUpdateSchema,
};
