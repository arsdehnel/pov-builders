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

		describe('int (int.pov.builders)', () => {
			it('builds correct URL from the env subdomain', () => {
				expect(topicUrl('ai', 'int.pov.builders')).toBe('https://ai.int.pov.builders');
			});

			it('builds correct URL when already on a topic subdomain', () => {
				expect(topicUrl('politics', 'ai.int.pov.builders')).toBe('https://politics.int.pov.builders');
			});
		});

		describe('stg (stg.pov.builders)', () => {
			it('builds correct URL from the env subdomain', () => {
				expect(topicUrl('ai', 'stg.pov.builders')).toBe('https://ai.stg.pov.builders');
			});

			it('builds correct URL when already on a topic subdomain', () => {
				expect(topicUrl('politics', 'ai.stg.pov.builders')).toBe('https://politics.stg.pov.builders');
			});
		});
	});
});
