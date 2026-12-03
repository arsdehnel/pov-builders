import { z } from 'zod';
import { scenarioTypes } from '@/data/scenario-types';
import { requiredString } from './utils';

const sharedFields = {
	type: z.enum(scenarioTypes),
	text: requiredString('Text'),
	order: z.number().int().min(0),
	valueId: z.string().uuid().nullable().optional(),
};

const formSchema = z.object({
	id: z.string().uuid().optional(), // Present for update, absent for create
	topicId: z.string().uuid(),
	...sharedFields,
});

const apiInsertSchema = z.object({ ...sharedFields });

const apiUpdateSchema = z.object({ ...sharedFields });

export const scenariosSchemas = {
	form: formSchema,
	apiInsert: apiInsertSchema,
	apiUpdate: apiUpdateSchema,
};
