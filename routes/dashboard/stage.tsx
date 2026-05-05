/**
 * WordPress dependencies
 */
import { Page } from '@wordpress/admin-ui';
import { useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import { WidgetDashboard, type DashboardWidget } from './widget-dashboard';
import { useWidgetTypes } from './widget-types';

const DEFAULT_LAYOUT: DashboardWidget[] = [
	{
		uuid: '1',
		type: 'core/welcome',
		placement: {
			width: 'full',
			height: 1,
		},
	},
	{
		uuid: '2',
		type: 'wordpress/quick-draft',
		type: 'core/quick-draft',
		placement: {
			width: 'fill',
			height: 1,
		},
	},
	{
		uuid: '3',
		type: 'core/activity',
		placement: {
			width: 'fill',
			height: 1,
		},
	},
	{
		uuid: '4',
		type: 'wordpress/site-health',
		type: 'core/site-health',
		placement: {
			width: 'fill',
			height: 1,
		},
	},
	{
		uuid: '5',
		type: 'wordpress/site-preview',
		type: 'core/site-preview',
		placement: {
			width: 'fill',
			height: 1,
		},
	},
	{
		uuid: '6',
		type: 'core/events',
		placement: {
			width: 'fill',
			height: 1,
		},
	},
	{
		uuid: '7',
		type: 'core/news',
		placement: {
			width: 'fill',
			height: 1,
		},
	},
	{
		uuid: '8',
		type: 'wordpress/hello-dolly',
		type: 'core/hello-dolly',
		placement: {
			width: 'full',
			height: 1,
		},
	},
];

function Dashboard() {
	const [ layout, setLayout ] =
		useState< DashboardWidget[] >( DEFAULT_LAYOUT );

	const widgetTypes = useWidgetTypes();

	return (
		<Page title={ __( 'Dashboard' ) } headingLevel={ 1 }>
			<WidgetDashboard
				layout={ layout }
				onLayoutChange={ setLayout }
				widgetTypes={ widgetTypes }
			/>
		</Page>
	);
}

export const stage = Dashboard;
