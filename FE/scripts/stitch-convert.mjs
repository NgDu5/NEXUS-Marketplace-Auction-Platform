#!/usr/bin/env node
import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { parse } from 'parse5';
import postcss from 'postcss';

const FE = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = resolve(process.argv[2] ?? join(FE, '..', '..', 'designs', 'stitch'));
const OUT = join(FE, 'src', 'stitch', 'generated');
const screensJson = JSON.parse(readFileSync(join(SRC, 'screens.json'), 'utf8'));
if (screensJson.length !== 90) throw new Error(`Expected 90 Stitch entries, found ${screensJson.length}`);
rmSync(join(OUT, 'screens'), { recursive: true, force: true });
mkdirSync(join(OUT, 'screens'), { recursive: true });

const REMOTE = existsSync(join(FE, 'scripts', 'stitch-remote-images.json')) ? JSON.parse(readFileSync(join(FE, 'scripts', 'stitch-remote-images.json'), 'utf8')) : {};
const ORIGINAL_ASSET = [
  ['original-logo', /logo/i, '/assets/stitch/nexus-logo.png'],
  ['original-asset', /(chawan|chén gốm)/i, '/assets/stitch/bowl.webp'],
  ['original-asset', /(strap|dây đeo)/i, '/assets/stitch/strap.webp'],
];
const IMAGE_RULES = [
  ['avatar', /^\s*(profile|portrait|avatar|headshot|user)\b|headshot|chân dung/i, '/assets/stitch/avatar.svg'],
  ['strap', /(camera strap|strap|saddle leather|STR-001)/i, '/assets/stitch/strap.webp'],
  ['camera', /(leica|camera|rangefinder|summicron|máy ảnh|CAM-00)/i, '/assets/stitch/camera.webp'],
  ['bowl', /(chawan|ceramic|bowl|vase|porcelain|pottery|gốm|chén|CER-001)/i, '/assets/stitch/bowl.webp'],
  ['gallery', /(gallery|auction house|phòng đấu giá|showroom|interior|exhibition)/i, '/assets/stitch/gallery.webp'],
];
const FALLBACK_IMAGE = '/assets/stitch/artifact.svg';
const imageMap = {};
function mapImage(url, hint, screen) {
  if (!/^https?:\/\//.test(url)) return url;
  const key = url;
  if (!imageMap[key]) {
    const remote = REMOTE[url];
    const asset = !remote && url.includes('/aida/') ? ORIGINAL_ASSET.find(([, re]) => re.test(hint)) : null;
    const rule = remote || asset ? null : IMAGE_RULES.find(([, re]) => re.test(hint));
    imageMap[key] = remote ? { local: remote.file, rule: 'original', width: remote.w, height: remote.h, hint: hint.slice(0, 160), screens: [] }
      : asset ? { local: asset[2], rule: asset[0], hint: hint.slice(0, 160), screens: [] }
      : { local: rule ? rule[2] : FALLBACK_IMAGE, rule: rule ? 'missing-' + rule[0] : 'missing-fallback', hint: hint.slice(0, 160), screens: [] };
  }
  if (!imageMap[key].screens.includes(screen)) imageMap[key].screens.push(screen);
  return imageMap[key].local;
}

const ATTR = { class: 'className', for: 'htmlFor', tabindex: 'tabIndex', colspan: 'colSpan', rowspan: 'rowSpan', maxlength: 'maxLength',
  minlength: 'minLength', readonly: 'readOnly', autocomplete: 'autoComplete', autofocus: 'autoFocus', spellcheck: 'spellCheck',
  contenteditable: 'contentEditable', crossorigin: 'crossOrigin', srcset: 'srcSet', enctype: 'encType', inputmode: 'inputMode',
  datetime: 'dateTime', frameborder: 'frameBorder', allowfullscreen: 'allowFullScreen', novalidate: 'noValidate', formaction: 'formAction',
  'accept-charset': 'acceptCharset', 'http-equiv': 'httpEquiv', cellpadding: 'cellPadding', cellspacing: 'cellSpacing', usemap: 'useMap',
  'xlink:href': 'xlinkHref', 'xml:space': 'xmlSpace', 'xmlns:xlink': 'xmlnsXlink', popovertarget: 'popoverTarget' };
const NUMERIC = new Set(['maxLength','minLength','rows','cols','size','tabIndex','colSpan','rowSpan','span','start']);
const BOOL = new Set(['disabled', 'checked', 'selected', 'readonly', 'required', 'multiple', 'autofocus', 'hidden', 'open', 'novalidate', 'allowfullscreen', 'controls', 'loop', 'muted', 'playsinline', 'autoplay', 'defer', 'async']);
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const BLOCK = new Set(['div','section','header','main','nav','aside','footer','form','ul','ol','li','table','thead','tbody','tfoot','tr','td','th','h1','h2','h3','h4','h5','h6','p','article','body','html','fieldset','details','summary','dl','dt','dd','figure','figcaption','svg','select','option','hr','br','img']);
const DROP = new Set(['script', 'link', 'meta', 'title', 'noscript', 'template', 'iframe']);
const camel = (s) => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
const js = (v) => JSON.stringify(v);
const attr = (v) => (/[\\"\n]/.test(String(v)) ? `{${js(v)}}` : js(v));

function styleObject(style, screen, hint) {
  const out = [];
  for (const decl of style.split(';')) {
    const i = decl.indexOf(':');
    if (i < 0) continue;
    let prop = decl.slice(0, i).trim();
    let value = decl.slice(i + 1).trim();
    if (!prop || !value) continue;
    value = value.replace(/url\((['"]?)(https?:[^)'"]+)\1\)/g, (_, q, u) => `url('${mapImage(u, hint || 'css background gallery', screen)}')`);
    const key = prop.startsWith('--') ? js(prop) : camel(prop.replace(/^-ms-/, 'ms-'));
    out.push(`${prop.startsWith('--') ? key : js(key)}:${js(value)}`);
  }
  return `{{${out.join(',')}}}`;
}

const stats = { elements: 0, droppedScripts: 0, droppedHandlers: 0, images: 0, forms: 0, buttons: 0 };
function attrs(node, screen, ctx) {
  const parts = [];
  const tag = node.tagName;
  const hint = (node.attrs.find((a) => a.name === 'data-alt')?.value ?? '') + ' ' + (node.attrs.find((a) => a.name === 'alt')?.value ?? '');
  let selectDefault;
  for (const { name, value } of node.attrs) {
    if (/^on[a-z]+$/.test(name)) { stats.droppedHandlers++; continue; }
    if (name === 'style') { parts.push(`style=${styleObject(value, screen, hint)}`); continue; }
    if (name === 'value' && (tag === 'input' || tag === 'textarea')) {
      const type = node.attrs.find((a) => a.name === 'type')?.value;
      parts.push(`${type === 'checkbox' || type === 'radio' ? 'value' : 'defaultValue'}=${attr(value)}`); continue;
    }
    if (name === 'checked' && tag === 'input') { parts.push('defaultChecked'); continue; }
    if (name === 'selected' && tag === 'option') continue;
    if (name === 'src' && (tag === 'img' || tag === 'source')) { stats.images++; parts.push(`src=${attr(mapImage(value, hint || ctx.label, screen))}`); continue; }
    if (name === 'srcset') continue;
    if (name.startsWith('data-') || name.startsWith('aria-')) { parts.push(`${name}=${attr(value)}`); continue; }
    if (name === 'class') { parts.push(`className=${attr(renameClasses(value, ctx.rename))}`); continue; }
    const mapped = ATTR[name] ?? (name.includes('-') && ctx.svg ? camel(name) : name);
    if (BOOL.has(name) && (value === '' || value === name)) { parts.push(mapped); continue; }
    if (NUMERIC.has(mapped) && /^-?\d+$/.test(value)) { parts.push(`${mapped}={${value}}`); continue; }
    parts.push(`${mapped}=${attr(value)}`);
  }
  if (tag === 'select') {
    const opt = node.childNodes.find((c) => c.tagName === 'option' && c.attrs.some((a) => a.name === 'selected'));
    if (opt) selectDefault = opt.attrs.find((a) => a.name === 'value')?.value ?? textOf(opt).trim();
    if (selectDefault !== undefined) parts.push(`defaultValue=${attr(selectDefault)}`);
  }
  if (tag === 'img' && !node.attrs.some((a) => a.name === 'alt')) parts.push(`alt=${attr(hint.trim())}`);
  if (tag === 'img' && !node.attrs.some((a) => a.name === 'loading')) parts.push('loading="lazy"');
  if (tag === 'button' && !node.attrs.some((a) => a.name === 'type')) parts.push('type="button"');
  return parts.length ? ' ' + parts.join(' ') : '';
}
const textOf = (n) => (n.nodeName === '#text' ? n.value : (n.childNodes ?? []).map(textOf).join(''));

function jsx(node, screen, ctx, depth = 0) {
  if (node.nodeName === '#comment' || node.nodeName === '#documentType') return '';
  if (node.nodeName === '#text') {
    if (ctx.pre) return `{${js(node.value)}}`;
    const t = node.value.replace(/\s+/g, ' ');
    if (t === '') return '';
    if (t === ' ') {
      const sib = node.parentNode.childNodes; const i = sib.indexOf(node);
      const prev = sib[i - 1], next = sib[i + 1];
      const blockish = (n) => !n || n.nodeName === '#comment' || (n.tagName && BLOCK.has(n.tagName)) || DROP.has(n.tagName) || n.tagName === 'style';
      if (blockish(prev) || blockish(next) || BLOCK.has(node.parentNode.tagName) && (!prev || !next)) return '';
    }
    return `{${js(t)}}`;
  }
  const tag = node.tagName;
  if (DROP.has(tag)) { if (tag === 'script') stats.droppedScripts++; return ''; }
  if (tag === 'style') return '';
  stats.elements++;
  if (tag === 'form') stats.forms++;
  if (tag === 'button') stats.buttons++;
  const childCtx = { ...ctx, svg: ctx.svg || tag === 'svg', pre: ctx.pre || tag === 'pre' };
  const a = attrs(node, screen, childCtx);
  if (tag === 'textarea') {
    const v = textOf(node);
    return `<textarea${a}${v ? ` defaultValue=${attr(v)}` : ''}/>`;
  }
  if (VOID.has(tag)) return `<${tag}${a}/>`;
  const children = (tag === 'template' ? node.content.childNodes : node.childNodes);
  const parts = children.map((c) => jsx(c, screen, childCtx, depth + 1)).filter(Boolean);
  if (childCtx.pre || !children.some((c) => c.tagName)) return `<${tag}${a}>${parts.join('')}</${tag}>`;
  const pad = '\n' + '  '.repeat(depth + 3);
  return `<${tag}${a}>${parts.map((x) => pad + '  ' + x).join('')}${pad}</${tag}>`;
}

function scopeCss(css, scope, screen) {
  const root = postcss.parse(css.replace(/url\((['"]?)(https?:[^)'"]+)\1\)/g, (_, q, u) => `url('${mapImage(u, 'css background gallery', screen)}')`));
  root.walkAtRules('layer', (at) => { at.replaceWith(at.nodes ?? []); });
  root.walkAtRules('import', (at) => at.remove());
  root.walkRules((rule) => {
    if (rule.parent?.type === 'atrule' && /keyframes/.test(rule.parent.name)) return;
    rule.selectors = rule.selectors.map((sel) => {
      const s = sel.trim();
      if (/^(html|body|:root)(\.[\w-]+)*$/.test(s) || s === 'html,body') return scope;
      if (/^(html|body)\s+/.test(s)) return s.replace(/^(html|body)\s+/, scope + ' ');
      if (s.startsWith('::-webkit-scrollbar')) return `${scope} ${s}, ${scope}${s}`;
      return `${scope} ${s}`;
    });
  });
  return root.toString();
}

const theme = {};
const conflicts = [];
const variants = {};
const SECTION_PREFIX = { fontSize: 'text', fontFamily: 'font' };
function mergeTheme(ext, screen) {
  const rename = {};
  for (const [section, values] of Object.entries(ext ?? {})) {
    theme[section] ??= {};
    for (const [k, v] of Object.entries(values)) {
      if (!(k in theme[section])) { theme[section][k] = v; continue; }
      if (JSON.stringify(theme[section][k]) === JSON.stringify(v)) continue;
      if (!SECTION_PREFIX[section]) { conflicts.push(`${screen}: ${section}.${k}`); continue; }
      const sig = section + ':' + k + ':' + JSON.stringify(v);
      variants[sig] ??= `${k}-v${Object.keys(variants).filter((x) => x.startsWith(section + ':' + k + ':')).length + 2}`;
      theme[section][variants[sig]] = v;
      rename[`${SECTION_PREFIX[section]}-${k}`] = `${SECTION_PREFIX[section]}-${variants[sig]}`;
    }
  }
  return rename;
}
function renameClasses(value, rename) {
  if (!rename || !Object.keys(rename).length) return value;
  return value.split(/\s+/).map((cls) => { const i = cls.lastIndexOf(':'); const base = cls.slice(i + 1); return rename[base] ? cls.slice(0, i + 1) + rename[base] : cls; }).join(' ');
}

const sha = (buf) => createHash('sha256').update(buf).digest('hex');
const manifest = [];
let css = '/* GENERATED by scripts/stitch-convert.mjs from designs/stitch — do not edit. */\n';
for (const entry of screensJson) {
  const folder = entry.Folder;
  const pngPath = join(SRC, entry.Image);
  const item = { id: folder, label: entry.Label, kind: entry.Code ? 'html' : 'image', viewport: /mobile/.test(folder) ? 'mobile' : 'desktop',
    group: folder.split('_')[0], source: { html: entry.Code, image: entry.Image, pngSha256: existsSync(pngPath) ? sha(readFileSync(pngPath)) : null } };
  if (entry.Code) {
    const htmlRaw = readFileSync(join(SRC, entry.Code));
    item.source.htmlSha256 = sha(htmlRaw);
    const html = htmlRaw.toString('utf8');
    const doc = parse(html);
    const htmlEl = doc.childNodes.find((n) => n.tagName === 'html');
    const head = htmlEl.childNodes.find((n) => n.tagName === 'head');
    const body = htmlEl.childNodes.find((n) => n.tagName === 'body');
    const title = textOf(head.childNodes.find((n) => n.tagName === 'title') ?? { nodeName: '#text', value: '' }).trim();
    let ctxRename = {};
    const cfgScript = [...head.childNodes, ...body.childNodes].find((n) => n.tagName === 'script' && /tailwind\.config/.test(textOf(n)));
    if (cfgScript) {
      const sandbox = { tailwind: {} };
      vm.runInNewContext(textOf(cfgScript), sandbox, { timeout: 1000 });
      ctxRename = mergeTheme(sandbox.tailwind.config?.theme?.extend, folder);
      if (Object.keys(ctxRename).length) item.tokenAliases = ctxRename;
      item.darkMode = sandbox.tailwind.config?.darkMode ?? null;
    }
    const scope = `.stitch-screen[data-screen="${folder}"]`;
    const styles = [];
    const collect = (n) => { if (n.tagName === 'style') styles.push(textOf(n)); (n.childNodes ?? []).forEach(collect); };
    collect(head); collect(body);
    if (styles.length) css += `/* ${folder} */\n${scopeCss(styles.join('\n'), scope, folder)}\n`;
    const htmlClass = htmlEl.attrs.find((a) => a.name === 'class')?.value ?? '';
    const bodyClass = body.attrs.find((a) => a.name === 'class')?.value ?? '';
    const bodyStyle = body.attrs.find((a) => a.name === 'style')?.value;
    const ctx = { label: entry.Label, svg: false, pre: false, rename: ctxRename };
    const inner = body.childNodes.map((c) => jsx(c, folder, ctx)).filter(Boolean).map((x) => '\n      ' + x).join('');
    const component = `/* GENERATED from designs/stitch/${entry.Code} by scripts/stitch-convert.mjs — do not edit. Source sha256 ${item.source.htmlSha256.slice(0, 16)} */
/* eslint-disable */
export const meta = ${js({ id: folder, label: entry.Label, title })} as const;
export default function StitchScreen() {
  return (<div className=${attr(renameClasses(['stitch-screen', htmlClass, bodyClass].filter(Boolean).join(' '), ctxRename))} data-screen=${attr(folder)}${bodyStyle ? ` style=${styleObject(bodyStyle, folder, '')}` : ''}>${inner}\n    </div>);
}
`;
    writeFileSync(join(OUT, 'screens', `${folder}.tsx`), component);
    item.title = title;
    item.generated = `src/stitch/generated/screens/${folder}.tsx`;
  } else {
    const local = { exquisite: 'bowl', luxury: 'strap', mysterious: 'gallery', vintage: 'camera' }[folder.split('_')[0]];
    item.asset = `/assets/stitch/${local}.webp`;
  }
  manifest.push(item);
}
if (conflicts.length) throw new Error('Tailwind theme conflicts across Stitch screens:\n' + conflicts.join('\n'));
writeFileSync(join(OUT, 'theme.json'), JSON.stringify(theme, null, 2) + '\n');
writeFileSync(join(OUT, 'screens.css'), css);
writeFileSync(join(OUT, 'manifest.json'), JSON.stringify({ generatedFrom: 'designs/stitch/screens.json', entries: manifest, images: imageMap, stats }, null, 2) + '\n');
writeFileSync(join(OUT, 'entries.json'), JSON.stringify(manifest.map(({ id, label, kind, viewport, group, title, asset }) => ({ id, label, kind, viewport, group, title, asset }))) + '\n');
const html = manifest.filter((m) => m.kind === 'html').length;
const missing = Object.values(imageMap).filter((i) => i.rule.startsWith('missing')).length;
const byRule = Object.values(imageMap).reduce((a, i) => ({ ...a, [i.rule]: (a[i.rule] ?? 0) + 1 }), {});
console.log(`Converted ${html} HTML screens + ${manifest.length - html} image assets; ${Object.keys(imageMap).length} remote images mapped (${missing} missing).`, byRule, stats);
