import { apiCall, browser, FE, loginThroughPage, open, page, Report, shot, writeEvidence } from './lib.mjs';

const includeNew = process.argv.includes('--new');
const operationsOnly = process.argv.includes('--operations');
const viewports = process.argv.includes('--narrow') ? [[320, 740]]
  : process.argv.includes('--mobile') ? [[390, 844]]
    : [[1440, 1000], [768, 1024], [390, 844]];
const report = new Report('workspace-audit');
const results = [];
const [products, auctions] = await Promise.all([apiCall('/products'), apiCall('/auctions')]);
const productRoute = products[0]?.id ? [`products/${products[0].id}`] : [];
const shopRoute = products[0]?.seller_id ? [`shops/${products[0].seller_id}`] : [];
const auctionRoute = auctions[0]?.id ? [`auctions/${auctions[0].id}`] : [];
const identity = ['profile', 'security', 'notifications'];
const staff = ['operations', 'operations/orders', 'operations/cases', 'operations/conversations', 'operations/dossier-appraisals'];
const plans = [
  {
    role: 'public',
    routes: ['', 'catalog', ...productRoute, ...shopRoute, 'auctions', ...auctionRoute,
      'login', 'register', 'register?type=seller', 'forgot-password',
      ...(includeNew ? ['recently-viewed'] : [])],
  },
  {
    role: 'buyer-a',
    routes: ['addresses', 'cart', 'checkout', 'orders', 'wallet', 'auction-wins', 'reputation',
      'messages', ...identity, ...productRoute, ...auctionRoute,
      ...(includeNew ? ['followed-shops', 'messages/assistant', 'auction-watch'] : [])],
    forbidden: ['admin/roles', 'admin/audit', 'operations/conversations', 'seller/inventory'],
  },
  {
    role: 'seller-a',
    routes: ['seller-application', 'seller/products', 'seller/products/new?mode=sale',
      'seller/products/new?mode=auction', 'seller/coupons', 'seller/inventory',
      'seller/inventory/adjust', 'seller/inventory/ledger', 'seller/pickup', 'seller/auctions',
      'seller/auctions/new', 'seller/fulfillment', 'seller/shipments', 'seller/orders', 'seller/cases',
      'seller/payables', 'seller/funds', 'seller/program', 'seller/reports', 'messages', 'addresses',
      ...identity],
    forbidden: ['wallet', 'admin/refunds', 'admin/audit', 'operations/moderation'],
  },
  {
    role: 'support',
    routes: [...staff.filter((route) => route !== 'operations/orders'), 'operations/moderation', 'operations/seller-applications',
      'operations/sellers', 'operations/payout-holds', ...identity,
      ...(includeNew ? ['operations/review-moderation'] : [])],
    forbidden: ['operations/orders', 'admin/refunds', 'admin/audit', 'seller/program'],
  },
  {
    role: 'admin',
    routes: [...staff, 'operations/moderation', 'operations/payout-holds', 'admin/audit',
      'admin/users', 'admin/roles', 'admin/categories', 'admin/refunds', 'admin/payables',
      'admin/coupons', 'admin/auction-calendar', 'admin/auction-events', ...identity,
      ...(includeNew ? ['operations/review-moderation'] : [])],
    forbidden: ['wallet'],
  },
];

async function inspect(p) {
  return p.evaluate(() => {
    const visible = (node) => node.getClientRects().length > 0 && getComputedStyle(node).visibility !== 'hidden';
    const broken = [...document.images].filter((image) => visible(image) && image.complete && !image.naturalWidth);
    const unnamed = [...document.querySelectorAll('button, a[href], input:not([type=hidden]), textarea, select')]
      .filter((node) => visible(node) && !node.closest('[aria-hidden=true],[inert]'))
      .filter((node) => !node.matches('option') && !node.getAttribute('aria-label') &&
        !node.getAttribute('aria-labelledby') && !node.getAttribute('title') &&
        !node.labels?.length && !node.textContent.trim() && !node.querySelector('img[alt]:not([alt=""])'))
      .map((node) => [node.tagName, node.getAttribute('type') ?? '', node.getAttribute('name') ?? ''].join(' ').trim());
    const current = [...document.querySelectorAll('aside [aria-current="page"]')].filter(visible).length;
    return {
      headings: [...document.querySelectorAll('main h1, h1')].filter(visible).map((el) => el.textContent.trim()).slice(0, 3),
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      unnamed,
      brokenImages: broken.map((el) => new URL(el.currentSrc || el.src, location.href).pathname),
      current,
      mojibake: /\ufffd|Ã[\x80-\xbf]|áº[\x80-\xbf]|á»[\x80-\xbf]/.test(document.body.innerText),
      baseFont: getComputedStyle(document.body).fontFamily,
      denied: document.body.innerText.includes('Không có quyền truy cập trang này'),
    };
  });
}

const b = await browser();
try {
  const selectedPlans = operationsOnly ? plans.filter(({ role }) => role !== 'public').map(({ role, routes, forbidden }) => ({
    role, routes: routes.filter((route) => /^(operations(?:\/|$)|admin\/|seller\/(inventory|pickup))/.test(route)), forbidden,
  })) : plans;
  await Promise.all(selectedPlans.map(async ({ role, routes, forbidden = [] }) => {
    const p = await page(b, { width: viewports[0][0], height: viewports[0][1] });
    try {
      if (role !== 'public') {
        await loginThroughPage(p, role);
        report.ok(`${role} · đăng nhập qua giao diện`, true);
      }
      for (const [width, height] of viewports) {
        await p.setViewportSize({ width, height });
        for (const route of routes) {
          p.errors.length = 0;
          p.apiFailures.length = 0;
          await open(p, route);
          const state = await inspect(p);
          const item = { role, width, route, ...state, errors: [...p.errors], apiFailures: [...p.apiFailures] };
          results.push(item);
          const issues = [item.denied && 'sai quyền', operationsOnly && !item.headings.length && 'không có tiêu đề màn hình', item.overflow > 1 && `tràn ${item.overflow}px`,
            item.current > 1 && 'nhiều mục đang chọn', item.mojibake && 'lỗi mã hóa',
            ...item.errors, ...item.apiFailures, ...item.brokenImages.map((url) => `ảnh lỗi ${url}`),
            ...item.unnamed.map((node) => `thiếu nhãn ${node}`)].filter(Boolean);
          report.ok(`${role} · ${width}px · #/${route}`, issues.length === 0, issues.join(' | '));
          if (issues.length || process.argv.includes('--shots')) {
            await shot(p, `workspace/${role}/${width}/${route.replace(/[^a-z0-9]+/gi, '-').slice(0, 96) || 'home'}`, false);
          }
        }
      }
      for (const route of forbidden) {
        await open(p, route);
        report.ok(`${role} · quyền bị chặn · #/${route}`, (await inspect(p)).denied);
      }
    } catch (error) {
      report.ok(`${role} · hoàn tất kiểm tra`, false, error.message.split('\n')[0]);
    } finally {
      await p.context().close();
    }
  }));
} finally {
  await b.close();
}
writeEvidence('workspace-audit.json', { url: FE, failed: report.failed, checks: report.checks, results });
console.log(`${report.checks.length - report.failed}/${report.checks.length} route checks PASS`);
process.exitCode = report.failed ? 1 : 0;
