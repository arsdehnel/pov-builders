import { route } from 'rwsdk/router';
import { requirePermissions } from '@/interrupters';
import Pages__share__character from './character';
import Pages__share__cyoa from './cyoa';
import Pages__share__index from './index';
import Pages__share__survey from './survey';

export default {
	default: [
		route('', [requirePermissions('__controls:read'), Pages__share__index]),
		route('/survey', [requirePermissions('__controls:read'), Pages__share__survey]),
		route('/cyoa', [requirePermissions('__controls:read'), Pages__share__cyoa]),
		route('/character', [requirePermissions('__controls:read'), Pages__share__character]),
	],
};
