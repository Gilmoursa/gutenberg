/**
 * External dependencies
 */
import clsx from 'clsx';

/**
 * WordPress dependencies
 */
import { Page } from '@wordpress/admin-ui';
import { useState, lazy, Suspense } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import type { ComponentType } from '@wordpress/element';

/**
 * Internal dependencies
 */
import styles from './style.module.css';

// ─────────────────────────────────────────────────────────────────────────────
// TEMPORARY DEMO — DELETE WHEN THE WIDGET RENDERING ENGINE LANDS.
// This file hardcodes a single widget (`hello-world`) behind a Suspense
// boundary just to prove the end-to-end pipeline (wp-build → script module →
// import map → dynamic import). The real implementation will ship a generic
// widget renderer driven by layout state, not a hardcoded import.
// ─────────────────────────────────────────────────────────────────────────────

// Opaque to the bundler; resolved at runtime via the WordPress import map.
const importFromImportMap = new Function(
	'specifier',
	'return import( specifier );'
) as ( specifier: string ) => Promise< { default: ComponentType } >;

const HelloWorldWidget = lazy( () => {
	// eslint-disable-next-line no-console
	console.log( 'importing `hello-world` widget' );
	return importFromImportMap( 'wp/widgets/hello-world/render' );
} );

/**
 * Internal dependencies
 */
import { WidgetDashboard, type DashboardWidget } from './widget-dashboard';
import { useWidgetTypes } from './widget-types';

const DEFAULT_LAYOUT: DashboardWidget[] = [
	{
		uuid: '1',
		type: 'wordpress/hello-world',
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
