import type { INodeProperties, INodePropertyOptions } from 'n8n-workflow';
import { plainLimitField } from './shared';

const show = (operation: string[]) => ({ resource: ['lead'], operation });

const toOptions = (values: string[]): INodePropertyOptions[] =>
	[...values].sort((a, b) => a.localeCompare(b)).map((v) => ({ name: v, value: v }));

const JOB_LEVELS = [
	'Ownership / Firm Leadership',
	'Executive Leadership',
	'Department Leadership',
	'People Management / Leadership',
	'Upper Mid-Level / Experienced IC',
	'Mid-Level (Individual Contributor)',
	'Entry-Level',
];
const DEPARTMENTS = [
	'Sales',
	'Marketing',
	'Engineering',
	'Operations',
	'Finance / Legal / Admin',
	'Human Resources',
	'Customer service',
	'Other',
];
const INDUSTRIES = [
	'Professional Services',
	'Manufacturing',
	'Financial Services',
	'Technology, Information and Media',
	'Government Administration',
	'Hospitals and Health Care',
	'Education',
	'Retail',
	'Accommodation Services',
	'Transportation, Logistics, Supply Chain and Storage',
	'Construction',
	'Administrative and Support Services',
	'Consumer Services',
	'Entertainment Providers',
	'Oil, Gas, and Mining',
	'Real Estate and Equipment Rental Services',
	'Wholesale',
	'Utilities',
	'Farming, Ranching, Forestry',
	'Holding Companies',
];

const multiText = (
	displayName: string,
	name: string,
	description: string,
	placeholder: string,
): INodeProperties => ({
	displayName,
	name,
	type: 'string',
	typeOptions: {
		multipleValues: true,
		multipleValueButtonText: `Add ${displayName.replace(/s$/, '')}`,
	},
	default: [],
	placeholder,
	description,
});

export const leadOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['lead'] } },
		options: [
			{
				name: 'Search',
				value: 'search',
				description:
					"Search Taplio's lead database for LinkedIn profiles that match your filters. Requires the Pro plan. Each lead returned counts toward your daily allowance.",
				action: 'Search leads',
			},
		],
		default: 'search',
	},
];

export const leadFields: INodeProperties[] = [
	plainLimitField(show(['search']), 100),
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: { show: show(['search']) },
		options: [
			multiText(
				'Company Names',
				'company_name',
				'The whole current company name as shown on LinkedIn. A lead matches any of them.',
				'e.g. Acme',
			),
			{
				displayName: 'Company Industries',
				name: 'industry',
				type: 'multiOptions',
				options: toOptions(INDUSTRIES),
				default: [],
				description: 'Industries of the current company',
			},
			{
				displayName: 'Countries',
				name: 'country',
				type: 'string',
				typeOptions: { multipleValues: true, multipleValueButtonText: 'Add Country' },
				default: [],
				placeholder: 'e.g. France',
				description: 'English country names, such as France or United States',
			},
			{
				displayName: 'Departments',
				name: 'department',
				type: 'multiOptions',
				options: toOptions(DEPARTMENTS),
				default: [],
			},
			multiText(
				'Job Titles',
				'job_title',
				"Current job titles. Every word of a title must be in the lead's current job title.",
				'e.g. Head of Growth',
			),
			{
				displayName: 'Keywords',
				name: 'q',
				type: 'string',
				default: '',
				placeholder: 'e.g. saas, growth',
				description:
					'Up to 5 keywords separated by commas, matched in the name, headline, current company and skills. A lead matches if any keyword matches.',
			},
			{
				displayName: 'Max Company Size',
				name: 'company_size_max',
				type: 'number',
				typeOptions: { minValue: 1 },
				default: 1000,
				description: 'Maximum number of employees',
			},
			{
				displayName: 'Max Followers',
				name: 'followers_max',
				type: 'number',
				typeOptions: { minValue: 0 },
				default: 100000,
			},
			{
				displayName: 'Min Company Size',
				name: 'company_size_min',
				type: 'number',
				typeOptions: { minValue: 1 },
				default: 1,
				description: 'Minimum number of employees',
			},
			{
				displayName: 'Min Followers',
				name: 'followers_min',
				type: 'number',
				typeOptions: { minValue: 0 },
				default: 0,
			},
			{
				displayName: 'Seniority',
				name: 'job_level',
				type: 'multiOptions',
				options: toOptions(JOB_LEVELS),
				default: [],
			},
		],
	},
];
