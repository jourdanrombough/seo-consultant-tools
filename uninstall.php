<?php
/**
 * Removes the plugin's settings and cached scans when it is deleted.
 *
 * @package SEO_Consultant_Tools
 */

if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

delete_option( 'otsct_settings' );

global $wpdb;
// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- One-time cleanup of this plugin's own transients.
$wpdb->query( "DELETE FROM {$wpdb->options} WHERE option_name LIKE '\\_transient\\_otsct\\_%' OR option_name LIKE '\\_transient\\_timeout\\_otsct\\_%'" );
