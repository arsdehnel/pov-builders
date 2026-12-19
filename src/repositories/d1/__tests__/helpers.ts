import { vi } from 'vitest';
import type {
	AttributeGroupDBRead,
	AttributeGroupSnippetDBRead,
	AttributeGroupValueDBRead,
	ScenarioChoiceDBRead,
	ScenarioDBRead,
	StanceDBRead,
	TopicDBRead,
	UserDBRead,
	ValueDBRead,
} from '@/types';

export const TEST_ID = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
export const TEST_ID_2 = 'cccccccc-cccc-cccc-cccc-cccccccccccc';
export const TEST_TOPIC_ID = 'dddddddd-dddd-dddd-dddd-dddddddddddd';
export const TEST_USER_ID = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';
export const TEST_VALUE_ID = 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee';
export const TEST_SCENARIO_ID = 'ffffffff-ffff-ffff-ffff-ffffffffffff';
export const TEST_STANCE_ID = '11111111-1111-1111-1111-111111111111';
export const TEST_ATTRIBUTE_GROUP_ID = '22222222-2222-2222-2222-222222222222';
export const TEST_ATTRIBUTE_GROUP_VALUE_ID = '33333333-3333-3333-3333-333333333333';
export const TEST_ATTRIBUTE_GROUP_SNIPPET_ID = '44444444-4444-4444-4444-444444444444';

export function makeTopicRow(overrides?: Partial<TopicDBRead>): TopicDBRead {
	return {
		id: TEST_ID,
		subdomain: 'test-topic',
		title: 'Test Topic',
		description: null,
		atpUri: null,
		atpCid: null,
		createdAt: '2024-01-01T00:00:00Z',
		createdBy: TEST_USER_ID,
		updatedAt: null,
		updatedBy: null,
		deletedAt: null,
		deletedBy: null,
		...overrides,
	};
}

export function makeStanceRow(overrides?: Partial<StanceDBRead>): StanceDBRead {
	return {
		id: TEST_ID,
		topicId: TEST_TOPIC_ID,
		slug: 'test-stance',
		label: 'Test Stance',
		icon: 'circle',
		color: '#ff0000',
		description: 'A test stance',
		example: 'An example',
		characterName: 'Test Character',
		characterTagline: 'A tagline',
		characterBio: 'A bio',
		order: 0,
		atpUri: null,
		atpCid: null,
		createdAt: '2024-01-01T00:00:00Z',
		createdBy: TEST_USER_ID,
		updatedAt: null,
		updatedBy: null,
		deletedAt: null,
		deletedBy: null,
		...overrides,
	};
}

export function makeValueRow(overrides?: Partial<ValueDBRead>): ValueDBRead {
	return {
		id: TEST_ID,
		topicId: TEST_TOPIC_ID,
		slug: 'test-value',
		label: 'Test Value',
		description: 'A test value',
		order: 0,
		atpUri: null,
		atpCid: null,
		createdAt: '2024-01-01T00:00:00Z',
		createdBy: TEST_USER_ID,
		updatedAt: null,
		updatedBy: null,
		deletedAt: null,
		deletedBy: null,
		...overrides,
	};
}

export function makeUserRow(overrides?: Partial<UserDBRead>): UserDBRead {
	return {
		id: TEST_USER_ID,
		did: 'did:plc:testuser123',
		handle: 'test.bsky.social',
		role: 'BASIC',
		createdAt: '2024-01-01T00:00:00Z',
		createdBy: null,
		updatedAt: null,
		updatedBy: null,
		deletedAt: null,
		deletedBy: null,
		...overrides,
	};
}

export function makeScenarioRow(overrides?: Partial<ScenarioDBRead>): ScenarioDBRead {
	return {
		id: TEST_ID,
		valueId: TEST_VALUE_ID,
		title: 'A test scenario',
		text: 'A test scenario situation',
		order: 0,
		createdAt: '2024-01-01T00:00:00Z',
		createdBy: TEST_USER_ID,
		updatedAt: null,
		updatedBy: null,
		deletedAt: null,
		deletedBy: null,
		...overrides,
	};
}

export function makeScenarioChoiceRow(overrides?: Partial<ScenarioChoiceDBRead>): ScenarioChoiceDBRead {
	return {
		id: TEST_ID,
		scenarioId: TEST_SCENARIO_ID,
		stanceId: TEST_STANCE_ID,
		text: 'A test choice',
		order: 0,
		createdAt: '2024-01-01T00:00:00Z',
		createdBy: TEST_USER_ID,
		updatedAt: null,
		updatedBy: null,
		deletedAt: null,
		deletedBy: null,
		...overrides,
	};
}

export function makeAttributeGroupRow(overrides?: Partial<AttributeGroupDBRead>): AttributeGroupDBRead {
	return {
		id: TEST_ATTRIBUTE_GROUP_ID,
		topicId: TEST_TOPIC_ID,
		slug: 'test-group',
		name: 'Test Group',
		order: 0,
		createdAt: '2024-01-01T00:00:00Z',
		createdBy: TEST_USER_ID,
		updatedAt: null,
		updatedBy: null,
		deletedAt: null,
		deletedBy: null,
		...overrides,
	};
}

export function makeAttributeGroupValueRow(overrides?: Partial<AttributeGroupValueDBRead>): AttributeGroupValueDBRead {
	return {
		id: TEST_ATTRIBUTE_GROUP_VALUE_ID,
		attributeGroupId: TEST_ATTRIBUTE_GROUP_ID,
		valueId: TEST_VALUE_ID,
		createdAt: '2024-01-01T00:00:00Z',
		createdBy: TEST_USER_ID,
		updatedAt: null,
		updatedBy: null,
		deletedAt: null,
		deletedBy: null,
		...overrides,
	};
}

export function makeAttributeGroupSnippetRow(overrides?: Partial<AttributeGroupSnippetDBRead>): AttributeGroupSnippetDBRead {
	return {
		id: TEST_ATTRIBUTE_GROUP_SNIPPET_ID,
		attributeGroupId: TEST_ATTRIBUTE_GROUP_ID,
		stanceId: TEST_STANCE_ID,
		text: 'A test snippet',
		createdAt: '2024-01-01T00:00:00Z',
		createdBy: TEST_USER_ID,
		updatedAt: null,
		updatedBy: null,
		deletedAt: null,
		deletedBy: null,
		...overrides,
	};
}

export function makeSpyLogger() {
	return {
		debug: vi.fn(),
		info: vi.fn(),
		warn: vi.fn(),
		error: vi.fn(),
		child: vi.fn().mockReturnThis(),
	};
}
