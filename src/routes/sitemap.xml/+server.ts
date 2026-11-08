import { sitemapXml } from '$demo';
import { PAGES } from '../demo/pages/pages';
import type { RequestHandler } from './$types';

export const prerender = true;

export const GET: RequestHandler = () =>
	new Response(
		sitemapXml(
			PAGES.flatMap((entry) => [entry.href, ...(entry.links ?? []).map((link) => link.href)])
		),
		{ headers: { 'Content-Type': 'application/xml' } }
	);
