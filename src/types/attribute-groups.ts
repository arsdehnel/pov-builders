import type { attributeGroupSnippets, attributeGroups, attributeGroupValues } from '@/models';

export type AttributeGroupDBRead = typeof attributeGroups.$inferSelect;
export type AttributeGroupValueDBRead = typeof attributeGroupValues.$inferSelect;
export type AttributeGroupSnippetDBRead = typeof attributeGroupSnippets.$inferSelect;
