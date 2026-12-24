import { NodeConnectionTypes, type INodeType, type INodeTypeDescription } from 'n8n-workflow';
import { resourceProperties, resourceProperty } from './resources';

export class Clair implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Clair',
		name: 'clair',
		icon: { light: 'file:clair.svg', dark: 'file:clair.dark.svg' },
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description:
			'Live web data from search engines, maps, marketplaces, job boards, news sites and social networks',
		defaults: {
			name: 'Clair',
		},
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'clairApi', required: true }],
		requestDefaults: {
			baseURL: 'https://api.clair.im',
			headers: {
				Accept: 'application/json',
				'User-Agent': 'n8n-nodes-clair',
			},
		},
		properties: [resourceProperty, ...resourceProperties],
	};
}
