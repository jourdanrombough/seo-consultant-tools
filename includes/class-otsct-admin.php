<?php
/**
 * Admin screens: the Intelligence Center (run scans from the dashboard) and
 * the settings page (theme, branding, call to action, limits).
 *
 * @package SEO_Consultant_Tools
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

final class OTSCT_Admin {

	const SLUG = 'seo-consultant-tools';

	public static function init() {
		add_action( 'admin_menu', array( __CLASS__, 'menu' ) );
		add_action( 'admin_init', array( __CLASS__, 'register_settings' ) );
		add_action( 'admin_enqueue_scripts', array( __CLASS__, 'assets' ) );
		add_filter( 'plugin_action_links_' . plugin_basename( OTSCT_FILE ), array( __CLASS__, 'action_links' ) );
	}

	public static function menu() {
		add_menu_page(
			'SEO Consultant Tools',
			'SEO Consultant Tools',
			'edit_posts',
			self::SLUG,
			array( __CLASS__, 'center_page' ),
			'dashicons-chart-area',
			58
		);
		add_submenu_page( self::SLUG, 'Intelligence Center', 'Intelligence Center', 'edit_posts', self::SLUG, array( __CLASS__, 'center_page' ) );
		add_submenu_page( self::SLUG, 'Settings', 'Settings', 'manage_options', self::SLUG . '-settings', array( __CLASS__, 'settings_page' ) );
	}

	public static function action_links( $links ) {
		array_unshift( $links, '<a href="' . esc_url( admin_url( 'admin.php?page=' . self::SLUG . '-settings' ) ) . '">Settings</a>' );
		return $links;
	}

	public static function assets( $hook ) {
		if ( false === strpos( (string) $hook, self::SLUG ) ) {
			return;
		}
		OTSCT_Plugin::register_assets();
		wp_enqueue_style( 'otsct' );
		if ( false !== strpos( (string) $hook, 'settings' ) ) {
			wp_enqueue_style( 'wp-color-picker' );
			wp_enqueue_script( 'wp-color-picker' );
			wp_add_inline_script( 'wp-color-picker', 'jQuery(function($){$(".otsct-color").wpColorPicker();});' );
		}
	}

	public static function center_page() {
		$s = OTSCT_Plugin::settings();
		echo '<div class="wrap otsct-admin-wrap">';
		echo '<h1 class="screen-reader-text">SEO Consultant Tools</h1>';
		// phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- render_app escapes its own output.
		echo OTSCT_Plugin::render_app(
			array(
				'eyebrow'  => 'Intelligence Center',
				'headline' => 'Scan any page in one pass.',
				'subhead'  => 'Redirects, headings, social previews and keywords for any URL, without leaving your dashboard.',
			)
		);
		echo '<p class="otsct-admin-tip">Add the tool to any page with <code>[seo_consultant_tools]</code>. Theme: <strong>' . esc_html( $s['theme'] ) . '</strong>. <a href="' . esc_url( admin_url( 'admin.php?page=' . self::SLUG . '-settings' ) ) . '">Change settings</a></p>';
		echo '</div>';
	}

	public static function register_settings() {
		register_setting(
			'otsct',
			OTSCT_Plugin::OPTION,
			array(
				'type'              => 'array',
				'sanitize_callback' => array( __CLASS__, 'sanitize' ),
				'default'           => OTSCT_Plugin::defaults(),
			)
		);
	}

	public static function sanitize( $in ) {
		$d   = OTSCT_Plugin::defaults();
		$in  = is_array( $in ) ? $in : array();
		$out = array();
		$out['theme']  = ( isset( $in['theme'] ) && 'dark' === $in['theme'] ) ? 'dark' : 'light';
		$out['accent'] = isset( $in['accent'] ) && sanitize_hex_color( $in['accent'] ) ? sanitize_hex_color( $in['accent'] ) : $d['accent'];
		foreach ( array( 'brand', 'eyebrow', 'headline', 'subhead', 'placeholder', 'cta_title', 'cta_text', 'cta_label' ) as $k ) {
			$out[ $k ] = isset( $in[ $k ] ) ? sanitize_text_field( $in[ $k ] ) : $d[ $k ];
		}
		$out['cta_url']    = isset( $in['cta_url'] ) ? esc_url_raw( $in['cta_url'] ) : $d['cta_url'];
		$out['cta_on']     = empty( $in['cta_on'] ) ? 0 : 1;
		$out['credit']     = empty( $in['credit'] ) ? 0 : 1;
		$out['rate_limit'] = isset( $in['rate_limit'] ) ? max( 0, min( 500, (int) $in['rate_limit'] ) ) : $d['rate_limit'];
		$allowed           = array( 'redirects', 'xray', 'social', 'keywords', 'cloud' );
		$out['tabs']       = isset( $in['tabs'] ) && is_array( $in['tabs'] ) ? array_values( array_intersect( $allowed, $in['tabs'] ) ) : array();
		if ( ! $out['tabs'] ) {
			$out['tabs'] = $allowed;
		}
		return $out;
	}

	private static function field( $key, $label, $s, $type = 'text', $help = '' ) {
		$name = OTSCT_Plugin::OPTION . '[' . $key . ']';
		echo '<tr><th scope="row"><label for="otsct-' . esc_attr( $key ) . '">' . esc_html( $label ) . '</label></th><td>';
		if ( 'textarea' === $type ) {
			echo '<textarea class="large-text" rows="2" id="otsct-' . esc_attr( $key ) . '" name="' . esc_attr( $name ) . '">' . esc_textarea( $s[ $key ] ) . '</textarea>';
		} elseif ( 'number' === $type ) {
			echo '<input type="number" min="0" max="500" class="small-text" id="otsct-' . esc_attr( $key ) . '" name="' . esc_attr( $name ) . '" value="' . esc_attr( $s[ $key ] ) . '">';
		} elseif ( 'color' === $type ) {
			echo '<input type="text" class="otsct-color" id="otsct-' . esc_attr( $key ) . '" name="' . esc_attr( $name ) . '" value="' . esc_attr( $s[ $key ] ) . '" data-default-color="#1a66c2">';
		} else {
			echo '<input type="' . esc_attr( $type ) . '" class="regular-text" id="otsct-' . esc_attr( $key ) . '" name="' . esc_attr( $name ) . '" value="' . esc_attr( $s[ $key ] ) . '">';
		}
		if ( $help ) {
			echo '<p class="description">' . esc_html( $help ) . '</p>';
		}
		echo '</td></tr>';
	}

	public static function settings_page() {
		if ( ! current_user_can( 'manage_options' ) ) {
			return;
		}
		$s   = OTSCT_Plugin::settings();
		$opt = OTSCT_Plugin::OPTION;
		$tabs = array(
			'redirects' => 'Redirects',
			'xray'      => 'Page X-Ray',
			'social'    => 'Social Previews',
			'keywords'  => 'Keywords',
			'cloud'     => 'Word Cloud',
		);
		?>
		<div class="wrap">
			<h1>SEO Consultant Tools: Settings</h1>
			<p>Put the tool on any page or post with <code>[seo_consultant_tools]</code>. Override per page with <code>[seo_consultant_tools theme="dark"]</code>, <code>accent="#7c3aed"</code>, <code>headline="..."</code> or <code>url="example.com"</code> to pre-fill and auto-run a scan.</p>
			<form method="post" action="options.php">
				<?php settings_fields( 'otsct' ); ?>
				<h2 class="title">Look</h2>
				<table class="form-table" role="presentation">
					<tr><th scope="row">Theme</th><td>
						<fieldset>
							<label><input type="radio" name="<?php echo esc_attr( $opt ); ?>[theme]" value="light" <?php checked( 'light', $s['theme'] ); ?>> Light</label><br>
							<label><input type="radio" name="<?php echo esc_attr( $opt ); ?>[theme]" value="dark" <?php checked( 'dark', $s['theme'] ); ?>> Dark</label>
						</fieldset>
					</td></tr>
					<?php self::field( 'accent', 'Accent color', $s, 'color', 'Buttons, highlights and the score ring use this color.' ); ?>
				</table>

				<h2 class="title">Branding and copy</h2>
				<table class="form-table" role="presentation">
					<?php
					self::field( 'brand', 'Brand name', $s, 'text', 'Shown on the report and on downloaded word clouds.' );
					self::field( 'eyebrow', 'Eyebrow', $s, 'text', 'Small label above the headline.' );
					self::field( 'headline', 'Headline', $s );
					self::field( 'subhead', 'Intro line', $s, 'textarea' );
					self::field( 'placeholder', 'URL box placeholder', $s );
					?>
				</table>

				<h2 class="title">Report tabs</h2>
				<table class="form-table" role="presentation">
					<tr><th scope="row">Show these tabs</th><td><fieldset>
					<?php foreach ( $tabs as $k => $label ) : ?>
						<label><input type="checkbox" name="<?php echo esc_attr( $opt ); ?>[tabs][]" value="<?php echo esc_attr( $k ); ?>" <?php checked( in_array( $k, $s['tabs'], true ) ); ?>> <?php echo esc_html( $label ); ?></label><br>
					<?php endforeach; ?>
					<p class="description">The Overview tab is always on.</p>
					</fieldset></td></tr>
				</table>

				<h2 class="title">Call to action</h2>
				<p>Shown under every report, so visitors who see problems know who can fix them.</p>
				<table class="form-table" role="presentation">
					<tr><th scope="row">Show it</th><td><label><input type="checkbox" name="<?php echo esc_attr( $opt ); ?>[cta_on]" value="1" <?php checked( ! empty( $s['cta_on'] ) ); ?>> Show the call to action box</label></td></tr>
					<?php
					self::field( 'cta_title', 'Title', $s );
					self::field( 'cta_text', 'Text', $s, 'textarea' );
					self::field( 'cta_label', 'Button label', $s );
					self::field( 'cta_url', 'Button link', $s, 'url' );
					?>
				</table>

				<h2 class="title">Limits</h2>
				<table class="form-table" role="presentation">
					<?php self::field( 'rate_limit', 'Scans per visitor', $s, 'number', 'Fresh scans each visitor can run per 10 minutes. Administrators are never limited. 0 turns the limit off.' ); ?>
					<tr><th scope="row">Credit link</th><td><label><input type="checkbox" name="<?php echo esc_attr( $opt ); ?>[credit]" value="1" <?php checked( ! empty( $s['credit'] ) ); ?>> Show a small "Powered by SEO Consultant Tools" line</label></td></tr>
				</table>
				<?php submit_button(); ?>
			</form>
		</div>
		<?php
	}
}
