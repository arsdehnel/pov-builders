import { route } from 'rwsdk/router';
import Pages__share__character from './character';
import Pages__share__cyoa from './cyoa';
import Pages__share from './index';
import Pages__share__survey from './survey';

export default {
	default: [
		route('', [Pages__share]),
		route('/survey', [Pages__share__survey]),
		route('/cyoa', [Pages__share__cyoa]),
		route('/character', [Pages__share__character]),
	],
};
