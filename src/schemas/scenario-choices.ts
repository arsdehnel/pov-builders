import { z } from 'zod';
import { requiredString } from './utils';

const sharedFields = {
	stanceId: z.string().uuid(),
	text: requiredString('Text'),
	order: z.number().int().min(0),
};

const apiInsertSchema = z.object({ ...sharedFields });

const apiUpdateSchema = z.object({ ...sharedFields });

export const scenarioChoicesSchemas = {
	apiInsert: apiInsertSchema,
	apiUpdate: apiUpdateSchema,
};
