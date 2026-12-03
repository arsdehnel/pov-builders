import { z } from 'zod';
import { requiredString } from './utils';

const sharedFields = {
	stanceId: z.string().uuid(),
	text: requiredString('Text'),
	order: z.number().int().min(0),
};

const formSchema = z.object({
	id: z.string().uuid().optional(), // Present for update, absent for create
	scenarioId: z.string().uuid(),
	...sharedFields,
});

const apiInsertSchema = z.object({ ...sharedFields });

const apiUpdateSchema = z.object({ ...sharedFields });

export const scenarioChoicesSchemas = {
	form: formSchema,
	apiInsert: apiInsertSchema,
	apiUpdate: apiUpdateSchema,
};
