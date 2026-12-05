<?php
/**
 * Plugin Name:       SEO Consultant Tools
 * Plugin URI:        https://optimizationtheory.com/
 * Description:       A white-label SEO intelligence center. One URL runs five free checks (redirects, page X-ray, social previews, keyword density and a word cloud) and returns one tabbed, animated report. Put it on your site for clients with [seo_consultant_tools], or run it from your own dashboard. Light or dark theme.
 * Version:           1.2.0
 * Requires at least: 5.8
 * Requires PHP:      7.4
 * Author:            Optimization Theory
 * Author URI:        https://optimizationtheory.com/
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       seo-consultant-tools
 *
 * @package SEO_Consultant_Tools
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'OTSCT_VERSION', '1.2.0' );
define( 'OTSCT_FILE', __FILE__ );
define( 'OTSCT_DIR', plugin_dir_path( __FILE__ ) );
define( 'OTSCT_URL', plugin_dir_url( __FILE__ ) );

require_once OTSCT_DIR . 'includes/class-otsct-analyzer.php';
require_once OTSCT_DIR . 'includes/class-otsct-scanner.php';
require_once OTSCT_DIR . 'includes/class-otsct-admin.php';

final class OTSCT_Plugin {

	const REST_NS   = 'seo-consultant-tools/v1';
	const OPTION    = 'otsct_settings';
	const SHORTCODE = 'seo_consultant_tools';

	public static function init() {
		add_action( 'init', array( __CLASS__, 'register_assets' ) );
		add_action( 'rest_api_init', array( __CLASS__, 'register_routes' ) );
		add_shortcode( self::SHORTCODE, array( __CLASS__, 'shortcode' ) );
		add_action( 'wp_enqueue_scripts', array( __CLASS__, 'maybe_enqueue' ) );
		OTSCT_Admin::init();
	}

	/** Defaults a fresh install starts with. */
	public static function defaults() {
		return array(
			'theme'        => 'light',
			'accent'       => '#1a66c2',
			'brand'        => get_bloginfo( 'name' ),
			'eyebrow'      => 'Free SEO report',
			'headline'     => 'One URL. Five checks. One report.',
			'subhead'      => 'Paste any page to see its redirects, headings, social previews and keywords in one scan.',
			'placeholder'  => 'example.com/page',
			'cta_on'       => 1,
			'cta_title'    => 'Want these fixed for you?',
			'cta_text'     => 'Send this report to an SEO who can turn the fixes into rankings.',
			'cta_label'    => 'Get in touch',
			'cta_url'      => home_url( '/contact/' ),
			'credit'       => 0,
			'rate_limit'   => 20,
			'tabs'         => array( 'redirects', 'xray', 'social', 'keywords', 'cloud' ),
		);
	}

	public static function settings() {
		$saved = get_option( self::OPTION, array() );
		$s     = wp_parse_args( is_array( $saved ) ? $saved : array(), self::defaults() );
		if ( ! is_array( $s['tabs'] ) ) {
			$s['tabs'] = self::defaults()['tabs'];
		}
		return $s;
	}

	public static function register_assets() {
		wp_register_style( 'otsct', OTSCT_URL . 'assets/sct.css', array(), OTSCT_VERSION );
		wp_register_script( 'otsct', OTSCT_URL . 'assets/sct.js', array(), OTSCT_VERSION, true );
	}

	public static function maybe_enqueue() {
		$post = get_post();
		if ( $post && has_shortcode( (string) $post->post_content, self::SHORTCODE ) ) {
			wp_enqueue_style( 'otsct' );
		}
	}

	/**
	 * Build the config the front end reads.
	 */
	public static function client_config( $overrides = array() ) {
		$s = self::settings();
		$s = array_merge( $s, array_filter( $overrides, 'strlen' ) );

		return array(
			'endpoint'    => esc_url_raw( rest_url( self::REST_NS . '/scan' ) ),
			'xray'        => esc_url_raw( rest_url( self::REST_NS . '/xray' ) ),
			'nonce'       => wp_create_nonce( 'wp_rest' ),
			'theme'       => 'dark' === $s['theme'] ? 'dark' : 'light',
			'accent'      => sanitize_hex_color( $s['accent'] ) ? sanitize_hex_color( $s['accent'] ) : '#1a66c2',
			'brand'       => sanitize_text_field( $s['brand'] ),
			'eyebrow'     => sanitize_text_field( $s['eyebrow'] ),
			'headline'    => sanitize_text_field( $s['headline'] ),
			'subhead'     => sanitize_text_field( $s['subhead'] ),
			'placeholder' => sanitize_text_field( $s['placeholder'] ),
			'url'         => isset( $overrides['url'] ) ? esc_url_raw( $overrides['url'] ) : '',
			'tabs'        => array_values( array_intersect( array( 'redirects', 'xray', 'social', 'keywords', 'cloud' ), (array) $s['tabs'] ) ),
			'cta'         => ! empty( $s['cta_on'] ) ? array(
				'title' => sanitize_text_field( $s['cta_title'] ),
				'text'  => sanitize_text_field( $s['cta_text'] ),
				'label' => sanitize_text_field( $s['cta_label'] ),
				'url'   => esc_url_raw( $s['cta_url'] ),
			) : null,
			'credit'      => ! empty( $s['credit'] ),
		);
	}

	public static function render_app( $overrides = array() ) {
		wp_enqueue_style( 'otsct' );
		wp_enqueue_script( 'otsct' );
		$wide = isset( $overrides['width'] ) && 'wide' === $overrides['width'];
		unset( $overrides['width'] );
		$config = self::client_config( $overrides );
		return sprintf(
			'<div class="otsct otsct--%1$s%5$s" data-otsct="%2$s" style="--sct-accent:%3$s"><noscript>%4$s</noscript></div>',
			esc_attr( $config['theme'] ),
			esc_attr( wp_json_encode( $config ) ),
			esc_attr( $config['accent'] ),
			esc_html__( 'SEO Consultant Tools needs JavaScript enabled.', 'seo-consultant-tools' ),
			$wide ? ' otsct--wide' : ''
		);
	}

	public static function shortcode( $atts ) {
		$atts = shortcode_atts(
			array(
				'theme'    => '',
				'accent'   => '',
				'headline' => '',
				'eyebrow'  => '',
				'subhead'  => '',
				'url'      => '',
				'width'    => 'wide',
			),
			$atts,
			self::SHORTCODE
		);
		$atts['theme'] = in_array( $atts['theme'], array( 'light', 'dark' ), true ) ? $atts['theme'] : '';
		return self::render_app( $atts );
	}

	/* ------------------------------------------------------------------ */

	public static function register_routes() {
		register_rest_route(
			self::REST_NS,
			'/scan',
			array(
				'methods'             => 'POST',
				'callback'            => array( __CLASS__, 'handle_scan' ),
				'permission_callback' => '__return_true',
				'args'                => array(
					'url' => array(
						'type'     => 'string',
						'required' => true,
					),
				),
			)
		);
		register_rest_route(
			self::REST_NS,
			'/xray',
			array(
				'methods'             => 'POST',
				'callback'            => array( __CLASS__, 'handle_xray' ),
				'permission_callback' => '__return_true',
			)
		);
	}

	/**
	 * Raw HTML of a page for the X-ray view. The browser paints it with scripts off
	 * and draws boxes over every heading.
	 */
	public static function handle_xray( WP_REST_Request $request ) {
		$url = self::normalize_url( (string) $request->get_param( 'url' ) );
		if ( ! $url ) {
			return new WP_Error( 'otsct_bad_url', 'That does not look like a public web address.', array( 'status' => 400 ) );
		}
		$key  = 'otsct_x_' . md5( $url );
		$hit  = get_transient( $key );
		if ( is_array( $hit ) ) {
			return rest_ensure_response( $hit );
		}
		if ( self::rate_limited() ) {
			return new WP_Error( 'otsct_rate_limited', 'You have run a lot of scans in a short time. Try again in a few minutes.', array( 'status' => 429 ) );
		}
		$trace = OTSCT_Scanner::trace( $url );
		$last  = end( $trace['hops'] );
		if ( ! $last || 'final' !== $last['type'] || '' === $trace['body'] ) {
			return new WP_Error( 'otsct_xray', 'The page could not be loaded for the X-ray.', array( 'status' => 422 ) );
		}
		$ct = isset( $last['headers']['content-type'] ) ? $last['headers']['content-type'] : 'text/html';
		if ( false === stripos( $ct, 'html' ) ) {
			return new WP_Error( 'otsct_xray', 'That URL did not return an HTML page.', array( 'status' => 422 ) );
		}
		$out = array(
			'html'      => $trace['body'],
			'final_url' => $last['url'],
		);
		set_transient( $key, $out, 10 * MINUTE_IN_SECONDS );
		return rest_ensure_response( $out );
	}

	public static function handle_scan( WP_REST_Request $request ) {
		$raw     = (string) $request->get_param( 'url' );
		$refresh = (bool) $request->get_param( 'refresh' );
		$url     = self::normalize_url( $raw );
		if ( ! $url ) {
			return new WP_Error( 'otsct_bad_url', 'That does not look like a public web address. Try something like example.com/page.', array( 'status' => 400 ) );
		}

		$key    = 'otsct_' . md5( $url );
		$cached = $refresh ? false : get_transient( $key );
		if ( is_array( $cached ) ) {
			$cached['cached'] = true;
			return rest_ensure_response( $cached );
		}

		if ( self::rate_limited() ) {
			return new WP_Error( 'otsct_rate_limited', 'You have run a lot of scans in a short time. Take a breather and try again in a few minutes.', array( 'status' => 429 ) );
		}

		$report = OTSCT_Scanner::scan( $url );
		if ( is_wp_error( $report ) ) {
			return $report;
		}
		set_transient( $key, $report, 10 * MINUTE_IN_SECONDS );
		return rest_ensure_response( $report );
	}

	public static function normalize_url( $url ) {
		$url = trim( (string) $url );
		if ( '' === $url || strlen( $url ) > 2048 ) {
			return '';
		}
		if ( ! preg_match( '#^https?://#i', $url ) ) {
			$url = 'http://' . ltrim( $url, '/' ); // Start at http so the https upgrade shows as a hop.
		}
		$url = esc_url_raw( $url, array( 'http', 'https' ) );
		return ( $url && wp_http_validate_url( $url ) ) ? $url : '';
	}

	private static function client_ip() {
		$ip = isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : '';
		foreach ( array( 'HTTP_CF_CONNECTING_IP', 'HTTP_X_REAL_IP' ) as $h ) {
			if ( ! empty( $_SERVER[ $h ] ) && filter_var( wp_unslash( $_SERVER[ $h ] ), FILTER_VALIDATE_IP ) ) {
				$ip = sanitize_text_field( wp_unslash( $_SERVER[ $h ] ) );
				break;
			}
		}
		return $ip;
	}

	public static function rate_limited() {
		$limit = (int) self::settings()['rate_limit'];
		if ( $limit <= 0 || current_user_can( 'manage_options' ) ) {
			return false;
		}
		$key   = 'otsct_rl_' . md5( self::client_ip() );
		$count = (int) get_transient( $key );
		if ( $count >= $limit ) {
			return true;
		}
		set_transient( $key, $count + 1, 10 * MINUTE_IN_SECONDS );
		return false;
	}
}

OTSCT_Plugin::init();

register_activation_hook(
	__FILE__,
	function () {
		if ( false === get_option( OTSCT_Plugin::OPTION, false ) ) {
			add_option( OTSCT_Plugin::OPTION, OTSCT_Plugin::defaults() );
		}
	}
);
