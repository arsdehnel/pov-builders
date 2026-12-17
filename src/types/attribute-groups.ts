import type { attributeGroupSnippets, attributeGroups, attributeGroupValues } from '@/models';

export type AttributeGroupDBRead = typeof attributeGroups.$inferSelect;
export type AttributeGroupValueDBRead = typeof attributeGroupValues.$inferSelect;
export type AttributeGroupSnippetDBRead = typeof attributeGroupSnippets.$inferSelect;

// Insert types — will be replaced by z.infer<schema> once Zod schemas are added
export type AttributeGroupInsert = {
	slug: string;
	name: string;
	order: number;
};

export type AttributeGroupSnippetInsert = {
	text: string;
};
