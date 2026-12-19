import type { z } from 'zod';
import type { attributeGroupSnippets, attributeGroups, attributeGroupValues } from '@/models';
import type { attributeGroupsSchemas } from '@/schemas';
import type { ValueDBRead } from './values';

export type AttributeGroupDBRead = typeof attributeGroups.$inferSelect;
export type AttributeGroupValueDBRead = typeof attributeGroupValues.$inferSelect;
export type AttributeGroupSnippetDBRead = typeof attributeGroupSnippets.$inferSelect;

export type AttributeGroupInsert = z.infer<typeof attributeGroupsSchemas.apiInsert>;

export type AttributeGroupWithDetails = AttributeGroupDBRead & {
	values: ValueDBRead[];
	snippets: Record<string, string>;
};
