/**
 * The client order app sends the signed card token and name as HTTP headers.
 * A header can only carry Latin-1 characters, so a name such as "Les Quizérables"
 * must be percent-encoded, and the server must be told to decode it.
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import axios from 'axios';
import { signedHeaders } from '@resources/clients/js/services/signedHeaders';
import { MenuService } from '@resources/clients/js/services/MenuService';

describe('signedHeaders', () => {
	it('percent-encodes the card token and the name', () => {
		expect(signedHeaders({ card: 'Tafel é', name: 'Les Quizérables 🍺' })).toEqual({
			'X-Card-Token': 'Tafel%20%C3%A9',
			'X-Order-Name': 'Les%20Quiz%C3%A9rables%20%F0%9F%8D%BA',
			'X-Signed-Params-Encoding': 'uri'
		});
	});

	it('encodes a literal percent sign, so that the server does not decode it twice', () => {
		expect(signedHeaders({ card: 'A%41B' })['X-Card-Token']).toBe('A%2541B');
	});

	it('sends nothing when there is no card token and no name', () => {
		expect(signedHeaders({ card: null, name: '' })).toEqual({});
		expect(signedHeaders()).toEqual({});
	});
});

describe('headers that the client order app sends', () => {
	let sent;

	beforeEach(() => {
		sent = [];

		// Same defaults as resources/clients/js/bootstrap.js for ?card=Tafel é&name=Les Quizérables
		const instance = axios.create({
			adapter: async (config) => {
				sent.push(config.headers.toJSON());
				return { data: { items: [] }, status: 200, statusText: 'OK', headers: {}, config };
			}
		});
		Object.assign(instance.defaults.headers.common, signedHeaders({
			card: 'Tafel é',
			name: 'Les Quizérables'
		}));

		// AbstractService calls window.axios.create(); return an instance that keeps the defaults.
		globalThis.window.axios = {
			create: (config) => axios.create({
				...config,
				adapter: instance.defaults.adapter,
				headers: { common: { ...instance.defaults.headers.common } }
			})
		};
		globalThis.CATLAB_DRINKS_CONFIG = { API: '' };
	});

	it('sends only encoded values with the menu request', async () => {
		await new MenuService().getMenu('Tafel é');

		expect(sent[0]['X-Card-Token']).toBe('Tafel%20%C3%A9');
		expect(sent[0]['X-Order-Name']).toBe('Les%20Quiz%C3%A9rables');
		expect(sent[0]['X-Signed-Params-Encoding']).toBe('uri');
	});

	it('sends only encoded values with the order request', async () => {
		await new MenuService().order({}, 'A%41B');

		expect(sent[0]['X-Card-Token']).toBe('A%2541B');
		expect(sent[0]['X-Signed-Params-Encoding']).toBe('uri');
	});

	it('keeps the default card header when a request has no card token', async () => {
		await new MenuService().getMenu(null);

		expect(sent[0]['X-Card-Token']).toBe('Tafel%20%C3%A9');
	});
});

describe('clients bootstrap', () => {
	const source = readFileSync(
		resolve(__dirname, '../../../../resources/clients/js/bootstrap.js'),
		'utf-8'
	);

	it('builds the default headers with signedHeaders', () => {
		expect(source).toContain('signedHeaders({');
		expect(source).not.toMatch(/\['X-(Card-Token|Order-Name)'\]\s*=/);
	});
});
