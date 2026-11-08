// What demo files and the /demo routes import. Parsers, scanners and class variants stay
// inside their folders: import them from there if a test needs them.
export {
	CanvasSwitch,
	CodePreview,
	ComponentDocs,
	ComponentGrid,
	DemoSection,
	GithubLink,
	LanguageSwitch,
	Playground,
	PreviewCanvas,
	PropsPanel,
	TokenTable
} from './components';
export { defineControls } from './controls';
export type { ControlDef, ControlPrimitive, ControlValues } from './controls';
export { canvasBackground } from './canvas';
export { generateMarkup } from './codegen';
export {
	allComponents,
	categories,
	categoryHref,
	componentHref,
	demoLoader,
	filterCategories,
	findCategory,
	findComponent
} from './registry';
export type { DemoCategory, DemoComponent } from './registry';
export { narrowFamily, tokenFamilies, tokenTotal } from './tokens';
export type { TokenFamily } from './tokens';
export { themeStore } from './theme';
export { toasterPositionStore, type ToasterPosition } from './toaster';
export { createCopyFeedback, type CopyFeedback } from './utils';
export {
	HELPERS_FOR,
	HELPER_ANCHORS,
	Seo,
	SITE,
	absoluteUrl,
	breadcrumbList,
	categoryMeta,
	clampDescription,
	componentMeta,
	displayName,
	isIndexable,
	relatedComponents,
	sitemapPaths,
	sitemapXml,
	homeJsonLd
} from './seo';
export type { CategoryMeta, PageMeta } from './seo';
export type { ComponentDoc, DocProp } from './docs';
