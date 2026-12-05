import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { topicUrl } from '../navigation';

describe('topicUrl', () => {
	describe('local dev (DEV=true)', () => {
		it('returns a local dev path regardless of hostname', () => {
			// import.meta.env.DEV is true in vitest by default
			expect(topicUrl('ai', 'localhost')).toBe('/dev/topic/ai');
		});

		it('uses the subdomain in the local dev path', () => {
			expect(topicUrl('politics', 'localhost')).toBe('/dev/topic/politics');
		});
	});

	describe('deployed environments (DEV=false)', () => {
		beforeEach(() => {
			(import.meta.env as Record<string, unknown>).DEV = false;
		});

		afterEach(() => {
			(import.meta.env as Record<string, unknown>).DEV = true;
		});

		describe('production (pov.builders)', () => {
			it('builds correct URL from the root domain', () => {
				expect(topicUrl('ai', 'pov.builders')).toBe('https://ai.pov.builders');
			});

			it('builds correct URL when already on a topic subdomain', () => {
				expect(topicUrl('politics', 'ai.pov.builders')).toBe('https://politics.pov.builders');
			});
		});

		describe('integration (integration.pov.builders)', () => {
			it('builds correct URL from the env subdomain', () => {
				expect(topicUrl('ai', 'integration.pov.builders')).toBe('https://ai.integration.pov.builders');
			});

			it('builds correct URL when already on a topic subdomain', () => {
				expect(topicUrl('politics', 'ai.integration.pov.builders')).toBe('https://politics.integration.pov.builders');
			});
		});

		describe('staging (staging.pov.builders)', () => {
			it('builds correct URL from the env subdomain', () => {
				expect(topicUrl('ai', 'staging.pov.builders')).toBe('https://ai.staging.pov.builders');
			});

			it('builds correct URL when already on a topic subdomain', () => {
				expect(topicUrl('politics', 'ai.staging.pov.builders')).toBe('https://politics.staging.pov.builders');
			});
		});
	});
});
