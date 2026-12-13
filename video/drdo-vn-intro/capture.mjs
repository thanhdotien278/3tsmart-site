// Chụp ảnh giao diện thật của DrDo.vn (bản hiện tại) chạy trên SANDBOX: mongod replica set riêng (cổng 27018),
// DB `drdo_vn_showcase` seed giả, API 4015, web 5183. KHÔNG chạy với app/DB thật của chủ máy.
// Chạy: node capture.mjs [guest,staff,customer,static]   (xem README: dựng sandbox, reset DB trước khi chạy lại)
import { chromium } from 'playwright-core';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE = process.env.DRDO_BASE ?? 'http://127.0.0.1:5183';
if (!/127\.0\.0\.1:5183|localhost:5183/.test(BASE)) throw new Error('Chỉ chụp trên sandbox cổng 5183');
const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, 'assets', 'shots');
mkdirSync(OUT, { recursive: true });
const STATE = path.join(HERE, 'assets', 'state.json');
const state = existsSync(STATE) ? JSON.parse(readFileSync(STATE, 'utf8')) : {};
const save = () => writeFileSync(STATE, JSON.stringify(state, null, 2));

const seed = readFileSync('/Users/Super/drdovn/apps/api/src/seed/users.seed.ts', 'utf8');
const cred = (email) => ({ email, password: new RegExp(`email: '${email.replace('.', '\\.')}',\\s*password: '([^']+)'`).exec(seed)[1] });
const only = new Set((process.argv[2] ?? '').split(',').filter(Boolean));
const want = (k) => only.size === 0 || only.has(k);

const b = await chromium.launch({ channel: 'chrome' });

// Ảnh QR minh hoạ (không quét được, có chữ DEMO): thay cho ảnh tải từ img.vietqr.io, không gửi dữ liệu ra ngoài.
async function fakeQrPng() {
  const ctx = await b.newContext({ viewport: { width: 400, height: 400 } });
  const p = await ctx.newPage();
  await p.setContent('<canvas id=c width=400 height=400></canvas>');
  await p.evaluate(() => {
    const c = document.getElementById('c').getContext('2d'); const N = 29, S = 12, O = 26;
    c.fillStyle = '#fff'; c.fillRect(0, 0, 400, 400); c.fillStyle = '#111';
    let s = 20261213; const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    const finder = (x, y) => { c.fillRect(O + x * S, O + y * S, 7 * S, 7 * S); c.fillStyle = '#fff'; c.fillRect(O + (x + 1) * S, O + (y + 1) * S, 5 * S, 5 * S); c.fillStyle = '#111'; c.fillRect(O + (x + 2) * S, O + (y + 2) * S, 3 * S, 3 * S); };
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const inF = (x < 8 && y < 8) || (x > N - 9 && y < 8) || (x < 8 && y > N - 9);
      if (!inF && rnd() > 0.5) c.fillRect(O + x * S, O + y * S, S, S);
    }
    [[0, 0], [N - 7, 0], [0, N - 7]].forEach(([x, y]) => { c.fillStyle = '#fff'; c.fillRect(O + (x - (x ? 1 : 0)) * S, O + (y - (y ? 1 : 0)) * S, 8 * S, 8 * S); c.fillStyle = '#111'; finder(x, y); });
    c.fillStyle = 'rgba(255,255,255,.92)'; c.fillRect(40, 168, 320, 64);
    c.fillStyle = '#b4552d'; c.font = '700 44px Inter, Arial'; c.textAlign = 'center'; c.fillText('QR DEMO', 200, 214);
  });
  const buf = await p.locator('canvas').screenshot();
  await ctx.close();
  return buf;
}
const QR = await fakeQrPng();

async function session(email) {
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, locale: 'vi-VN' });
  await ctx.route('**/img.vietqr.io/**', (r) => r.fulfill({ status: 200, contentType: 'image/png', body: QR }));
  await ctx.addInitScript(() => { const st = document.createElement('style'); st.textContent = 'footer{visibility:hidden!important}'; document.addEventListener('DOMContentLoaded', () => document.head.appendChild(st)); });
  const p = await ctx.newPage();
  p.on('dialog', (d) => d.accept());
  if (email) {
    const c = cred(email);
    await p.goto(`${BASE}/login`); await p.waitForLoadState('networkidle');
    await p.fill('#login-email', c.email); await p.fill('#login-password', c.password);
    await Promise.all([p.waitForURL((u) => !u.pathname.startsWith('/login')), p.click('button[type=submit]')]);
    await p.waitForLoadState('networkidle');
  }
  return p;
}
const settle = async (p, ms = 700) => { await p.waitForLoadState('networkidle'); await p.waitForTimeout(ms); };
const go = async (p, url) => { await p.goto(`${BASE}${url}`); await settle(p); };
// full: chụp cả trang nhưng cắt trước footer (footer của app có hotline/email placeholder)
const MARKS_FILE = path.join(HERE, 'assets', 'marks.json');
const marksDb = existsSync(MARKS_FILE) ? JSON.parse(readFileSync(MARKS_FILE, 'utf8')) : {};
async function shot(p, name, { full = false, marks = null } = {}) {
  await p.evaluate(() => Promise.all([...document.images].filter(i => i.loading !== 'lazy').map(i => i.complete ? null : new Promise(r => { i.onload = r; i.onerror = r; }))));
  await p.waitForTimeout(450);
  if (marks) {
    marksDb[name] = {};
    for (const [k, sel] of Object.entries(marks)) {
      const bb = await p.locator(sel).first().boundingBox().catch(() => null);
      if (!bb) { console.log('  !! mark thiếu', name, k, sel); continue; }
      marksDb[name][k] = { x: +bb.x.toFixed(1), y: +bb.y.toFixed(1), w: +bb.width.toFixed(1), h: +bb.height.toFixed(1) };
    }
    writeFileSync(MARKS_FILE, JSON.stringify(marksDb, null, 2));
  }
  const opt = { path: path.join(OUT, `${name}.png`) };
  if (full) {
    const h = await p.evaluate(() => { const f = document.querySelector('footer'); return Math.round(f ? f.getBoundingClientRect().top + window.scrollY : document.documentElement.scrollHeight); });
    Object.assign(opt, { fullPage: true, clip: { x: 0, y: 0, width: 1440, height: Math.max(900, h) } });
  }
  await p.screenshot(opt); console.log('saved', name);
}
const scrollTo = async (p, sel, offset = 120) => { await p.locator(sel).first().scrollIntoViewIfNeeded(); await p.evaluate((o) => window.scrollBy(0, -o), offset); await p.waitForTimeout(300); };
const scrollTop = async (p, sel, offset = 140) => { await p.locator(sel).first().evaluate((el, o) => { window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - o); }, offset); await p.waitForTimeout(350); };
const field = (p, label, v) => p.getByLabel(label, { exact: true }).fill(v);

if (want('setup')) {
  const a = await session('admin@drdo.vn');
  await go(a, '/admin/settings');
  await a.fill('#setting-bank-code', 'VCB'); await a.fill('#setting-account-number', '0000000000'); await a.fill('#setting-account-name', 'DRDO DEMO');
  await a.getByRole('button', { name: /Lưu/ }).first().click(); await a.waitForTimeout(1500);
  await shot(a, 'admin-settings');
}

if (want('guest')) {
  const p = await session();
  await go(p, '/'); await shot(p, 'home', { marks: { search: 'input[placeholder*="Tìm toner"]', cta: 'a:has-text("Mua ngay")' } });
  await go(p, '/products?q=serum'); await shot(p, 'products-serum');
  await go(p, '/products');
  await p.locator('button:visible', { hasText: /Da dầu/i }).first().click(); await settle(p, 900);
  await shot(p, 'products-oily', { marks: { chipOily: 'button:visible:has-text("Da dầu")', card1: 'a[href^="/products/"] >> nth=0' } });
  // chọn sản phẩm có >= 2 biến thể
  const hrefs = await p.locator('a[href^="/products/"]').evaluateAll((as) => [...new Set(as.map((a) => a.getAttribute('href')))]);
  let chosen = null;
  for (const h of hrefs) {
    await go(p, h);
    if ((await p.locator('button.variant-option').count()) >= 2) { chosen = h; break; }
  }
  if (!chosen) throw new Error('Không có sản phẩm nhiều biến thể trong lọc Da dầu');
  state.guestProduct = chosen; console.log('product', chosen);
  await shot(p, 'product-detail');
  await p.locator('button.variant-option:not(.variant-option--out)').nth(1).click(); await p.waitForTimeout(500);
  await shot(p, 'product-variant', { marks: { variants: '.variant-selector', add: 'button:has-text("Thêm vào giỏ hàng")', price: 'text=/\\d+\\.\\d{3} ₫/' } });
  await p.getByRole('button', { name: /Thêm vào giỏ/ }).first().click(); await p.getByRole('dialog').waitFor(); await p.waitForTimeout(700);
  await shot(p, 'cart-drawer', { marks: { drawer: '[role=dialog]', pay: 'a:has-text("Tiến hành thanh toán")' } });
  await p.getByRole('link', { name: 'Tiến hành thanh toán' }).click(); await settle(p);
  await field(p, 'Họ tên người nhận', 'Nguyễn Minh An'); await field(p, 'Số điện thoại', '0900000000'); await field(p, 'Địa chỉ', '12 Đường Mẫu');
  await field(p, 'Phường/Xã', 'Phường Mẫu'); await field(p, 'Quận/Huyện', 'Quận Một'); await field(p, 'Tỉnh/Thành phố', 'TP. Mẫu');
  await shot(p, 'checkout-guest', { marks: { name: '#ship-name', phone: '#ship-phone', head: 'h1' } });
  await p.locator('input[name=paymentMethod]').nth(1).check(); await p.waitForTimeout(300);
  await p.fill('#coupon-code', 'DRDO10'); await p.getByRole('button', { name: 'Áp dụng mã' }).click(); await p.waitForTimeout(1500);
  await scrollTo(p, '#coupon-heading', 220); await shot(p, 'checkout-coupon', { marks: { total: 'text=Tổng cộng >> xpath=..', discount: 'text=/Giảm giá \\(/ >> xpath=..', summary: 'button:has-text("Đặt hàng") >> xpath=../..', coupon: '#coupon-code' } });
  await p.getByRole('button', { name: 'Đặt hàng', exact: true }).click(); await p.waitForURL(/orders\/lookup/); await settle(p, 1200);
  const no = (await p.locator('body').innerText()).match(/DRD-\d{8}-\d{4}/)?.[0];
  state.guestOrderNo = no; state.guestPhone = '0900000000'; save(); console.log('guest order', no);
  await shot(p, 'order-guest-top');
  await scrollTo(p, '.vietqr-box', 160); await shot(p, 'order-vietqr', { marks: { qr: '.vietqr-box__qr', box: '.vietqr-box', total: 'text=Tổng cộng >> xpath=..' } });
  await shot(p, 'order-guest-full', { full: true });
}

if (want('staff')) {
  const no = state.guestOrderNo; if (!no) throw new Error('Cần chạy guest trước');
  const a = await session('admin@drdo.vn');
  const e = await session('employee@drdo.vn');
  await go(e, '/employee/orders'); await shot(e, 'employee-orders');
  await go(e, `/employee/orders/${no}`); await shot(e, 'staff-order-unpaid');
  await scrollTop(e, '#payment-heading', 330); await shot(e, 'staff-payment-unpaid', { marks: { pay: 'section[aria-labelledby="payment-heading"]', btn: 'button:has-text("Xác nhận đã thanh toán")' } });
  await e.evaluate(() => window.scrollTo(0, 0));
  await e.getByRole('button', { name: 'Xác nhận xử lý' }).click(); await e.waitForTimeout(1200);
  await e.getByRole('button', { name: 'Xác nhận đã thanh toán' }).click(); await e.waitForTimeout(1500);
  await shot(e, 'employee-order-paid');
  await e.getByRole('button', { name: 'Giao hàng', exact: true }).click(); await e.waitForTimeout(700);
  await e.fill('#ship-carrier-name', 'Giao Hàng Nhanh'); await e.fill('#ship-tracking-code', 'GHN-DEMO-0001');
  await shot(e, 'ship-dialog', { marks: { dialog: '[role=dialog]', carrier: '#ship-carrier-name', tracking: '#ship-tracking-code' } });
  await e.getByRole('button', { name: 'Xác nhận giao hàng' }).click(); await e.waitForTimeout(1800);
  await shot(e, 'staff-order-shipped');
  await go(a, `/admin/orders/${no}`); await shot(a, 'admin-order-paid');
  await go(a, '/admin'); await scrollTo(a, 'h2:has-text("Biến thể sắp hết hàng")', 80); await shot(a, 'admin-dashboard-lowstock');
  await go(a, '/admin'); await shot(a, 'admin-dashboard');
  await go(a, '/admin/audit-logs'); await shot(a, 'admin-audit');
  const g = await session();
  await go(g, '/orders/lookup');
  await g.fill('#lookup-order-no', no); await g.fill('#lookup-shipping-phone', state.guestPhone);
  await g.getByRole('button', { name: /Tra cứu/ }).click(); await settle(g, 1200);
  await shot(g, 'lookup-result');
  await scrollTo(g, '#lookup-shipping-heading', 160); await shot(g, 'lookup-tracking', { marks: { track: 'section:has-text("Mã vận đơn") >> nth=-1', ship: '#lookup-shipping-heading >> xpath=..' } });
}

if (want('customer')) {
  const c = await session('customer@drdo.vn');
  // dọn giỏ của khách seed (qua UI) để số lượng = 1
  await go(c, '/cart');
  for (let k = 0; k < 8; k++) { const del = c.getByRole('button', { name: /Xóa|Xoá/ }).first(); if (!(await del.count())) break; await del.click(); await c.waitForTimeout(600); }
  await go(c, '/products/serum-cocoon-bi-dao-giam-mun');
  await c.getByRole('button', { name: /Thêm vào giỏ/ }).first().click(); await c.getByRole('dialog').waitFor(); await c.waitForTimeout(600);
  await c.getByRole('link', { name: 'Tiến hành thanh toán' }).click(); await settle(c, 1000);
  await field(c, 'Họ tên người nhận', 'Trần Thu Hà'); await field(c, 'Số điện thoại', '0900000003'); await field(c, 'Địa chỉ', '25 Đường Mẫu');
  await field(c, 'Phường/Xã', 'Phường Mẫu'); await field(c, 'Quận/Huyện', 'Quận Hai'); await field(c, 'Tỉnh/Thành phố', 'TP. Mẫu');
  await c.fill('#coupon-code', 'DRDO10'); await c.getByRole('button', { name: 'Áp dụng mã' }).click(); await c.waitForTimeout(1500);
  await scrollTo(c, '#loyalty-heading', 160);
  await c.fill('#points-to-redeem', '200'); await c.getByRole('button', { name: 'Áp dụng điểm' }).click(); await c.waitForTimeout(1500);
  await shot(c, 'checkout-points', { marks: { discount: 'text=/Giảm giá \\(/ >> xpath=..', points: 'text=/Điểm thưởng \\(/ >> xpath=..', total: 'text=Tổng cộng >> xpath=..', input: '#points-to-redeem' } });
  await c.getByRole('button', { name: 'Đặt hàng', exact: true }).click(); await c.waitForURL(/\/orders\/DRD-/); await settle(c, 1000);
  const no = c.url().match(/DRD-\d{8}-\d{4}/)[0]; state.customerOrderNo = no; save(); console.log('customer order', no);
  await shot(c, 'order-customer');
  const e = await session('employee@drdo.vn');
  await go(e, `/employee/orders/${no}`);
  await e.getByRole('button', { name: 'Xác nhận xử lý' }).click(); await e.waitForTimeout(1200);
  await e.getByRole('button', { name: 'Xác nhận đã thanh toán' }).click(); await e.waitForTimeout(1200);
  await e.getByRole('button', { name: 'Giao hàng', exact: true }).click(); await e.waitForTimeout(600);
  await e.fill('#ship-carrier-name', 'Giao Hàng Nhanh'); await e.fill('#ship-tracking-code', 'GHN-DEMO-0002');
  await e.getByRole('button', { name: 'Xác nhận giao hàng' }).click(); await e.waitForTimeout(1500);
  await e.getByRole('button', { name: 'Đã giao hàng', exact: true }).click(); await e.waitForTimeout(1800);
  await go(c, '/loyalty'); await shot(c, 'loyalty-after', { marks: { table: 'table', row0: 'tbody tr >> nth=0', row1: 'tbody tr >> nth=1', row2: 'tbody tr >> nth=2', cards: 'text=Số dư điểm >> xpath=../..' } });
  await go(c, '/orders'); await shot(c, 'customer-orders');
  const a = await session('admin@drdo.vn');
  await go(a, '/admin/coupons'); await shot(a, 'admin-coupons', { marks: { table: 'table', limited5: 'tr:has-text("LIMITED5")', future25: 'tr:has-text("FUTURE25")', drdo10: 'tr:has-text("DRDO10")' } });
  await go(a, '/admin/promotions'); await shot(a, 'admin-promotions');
  await go(a, '/admin/loyalty'); await shot(a, 'admin-loyalty');
}

if (want('panels')) {
  const e = await session('employee@drdo.vn');
  await go(e, `/employee/orders/${state.guestOrderNo}`); await scrollTop(e, '#payment-heading', 330); await shot(e, 'staff-payment-employee-paid', { marks: { pay: 'section[aria-labelledby="payment-heading"]', inv: 'text=/Tồn kho:/' } }); await e.locator('section[aria-labelledby="payment-heading"]').screenshot({ path: path.join(OUT, 'panel-pay-employee.png') });
  const a = await session('admin@drdo.vn');
  await go(a, `/admin/orders/${state.guestOrderNo}`); await scrollTop(a, '#payment-heading', 330); await shot(a, 'staff-payment-admin-paid', { marks: { pay: 'section[aria-labelledby="payment-heading"]', revert: 'button:has-text("Đặt lại chưa thanh toán")' } }); await a.locator('section[aria-labelledby="payment-heading"]').screenshot({ path: path.join(OUT, 'panel-pay-admin.png') });
}

if (want('retake')) {
  const c = await session('customer@drdo.vn');
  await go(c, '/loyalty'); await shot(c, 'loyalty-after', { marks: { table: 'table', row0: 'tbody tr >> nth=0', row1: 'tbody tr >> nth=1', row2: 'tbody tr >> nth=2', cards: 'text=Số dư điểm >> xpath=../..' } });
  const a = await session('admin@drdo.vn');
  await go(a, '/admin'); await shot(a, 'admin-dashboard');
  await scrollTop(a, 'h2:has-text("Biến thể sắp hết hàng")', 120); await shot(a, 'admin-dashboard-lowstock', { marks: { variants: 'section:has(h2:has-text("Biến thể sắp hết hàng")) >> nth=-1', row0: 'section:has(h2:has-text("Biến thể sắp hết hàng")) tbody tr >> nth=0' } });
  await go(a, '/admin/audit-logs'); await shot(a, 'admin-audit', { marks: { row0: 'tbody tr >> nth=0', row1: 'tbody tr >> nth=1', table: 'table' } });
}

if (want('static')) {
  const a = await session('admin@drdo.vn');
  await go(a, '/admin/products'); await shot(a, 'admin-products');
  const e = await session('employee@drdo.vn');
  await go(e, '/admin'); await shot(e, 'employee-admin-forbidden', { marks: { msg: 'main >> text=/quyền/i' } });
}
await b.close();
