import { z } from 'zod';
import { requiredString } from './utils';

const hexColor = z
	.string()
	.trim()
	.transform(v => (v.startsWith('#') ? v : `#${v}`))
	.pipe(z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Color must be a valid 6-digit hex color code (e.g. #ff0000)'));

const sharedFields = {
	slug: requiredString('Slug', 30),
	label: requiredString('Label', 100),
	icon: requiredString('Icon', 255),
	color: hexColor,
	description: requiredString('Description', 500),
	example: requiredString('Example', 500),
	characterName: requiredString('Character name', 255),
	characterTagline: requiredString('Character tagline', 255),
	characterBio: requiredString('Character bio'),
	order: z.number().int().min(0),
};

const apiInsertSchema = z.object({ ...sharedFields });

const apiUpdateSchema = z.object({ ...sharedFields });

export const stancesSchemas = {
	apiInsert: apiInsertSchema,
	apiUpdate: apiUpdateSchema,
};
