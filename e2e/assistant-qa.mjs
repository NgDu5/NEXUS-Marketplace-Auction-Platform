import { expect } from '@playwright/test';
import { apiCall, browser, login, open, overflowX, page, Report, shot, uuid, writeEvidence } from './lib.mjs';

const live = process.argv.includes('--live');
const report = new Report('assistant-qa');
const availability = '/conversations/assistant/availability';
const answer = '/conversations/assistant/answer';
const [buyer, other, support] = await Promise.all([login('buyer-a'), login('buyer-b'), login('support')]);
const b = await browser();

async function ask(p, text) {
  const field = p.getByRole('searchbox', { name: 'Bạn cần hỗ trợ điều gì?' });
  await field.fill(text);
  await field.press('Enter');
}

async function check(label, work) {
  try {
    await work();
    report.ok(label, true);
  } catch (error) {
    report.ok(label, false, error.message.split('\n').slice(0, 6).join(' '));
  }
}

try {
  await check(live ? 'QA có cấu hình gọi Gemini' : 'QA mở được trợ lý ở chế độ FAQ', async () => {
    expect((await apiCall(availability, buyer)).geminiEnabled).toBe(live);
    await expect(apiCall(availability, support)).rejects.toMatchObject({ status: 403 });
  });

  const mobile = await page(b, { width: 390, height: 844, session: buyer });
  await open(mobile, 'messages/assistant');
  await check('Từ ngoài phạm vi không kéo câu hỏi sang ví hoặc khiếu nại', async () => {
    const text = 'Vì sao vợ tôi thích màu hồng?';
    expect(await apiCall(answer, { ...buyer, method: 'POST', body: { question: text } })).toMatchObject({ kind: 'HANDOFF', citations: [] });
    await ask(mobile, text);
    await expect(mobile.getByText('Bạn có thể chọn chủ đề gần nhất hoặc nhắn cho nhân viên.')).toBeVisible();
    await expect(mobile.getByRole('link', { name: 'Đọc hướng dẫn' })).toHaveCount(0);
  });

  await check('Tra cứu chỉ dùng API nội bộ, đúng chủ đơn và nhận mã từ câu hỏi', async () => {
    const orders = await apiCall('/conversations/assistant/orders', buyer);
    const current = orders.find((order) => /^NX-[0-9A-F]{8}-[0-9A-F]{3}$/.test(order.order_number));
    expect(current, 'QA cần có một đơn Nexus mẫu của buyer-a').toBeDefined();
    const query = '/conversations/assistant/orders?' + new URLSearchParams({ q: current.order_number });
    expect(await apiCall(query, other)).toEqual([]);
    let submitted = 0;
    const countAssistant = (request) => {
      if (new URL(request.url()).pathname === '/api/v1' + answer) submitted++;
    };
    mobile.on('request', countAssistant);
    try {
      await ask(mobile, 'Tra cứu đơn ' + current.order_number + ' đã thanh toán qua VNPAY');
      await expect(mobile.getByLabel('Tìm theo mã đơn')).toHaveValue(current.order_number);
      await expect(mobile.getByRole('link', { name: 'Xem chi tiết đơn' })).toHaveAttribute('href', '#/orders/' + current.id);
      expect(submitted).toBe(0);
      await mobile.getByRole('button', { name: 'Hỏi nhân viên về đơn này' }).click();
      await expect(mobile.getByText(current.order_number, { exact: true })).toBeVisible();
      const message = 'Kiểm thử chuyển CSKH Nexus ' + uuid().slice(0, 8);
      await mobile.getByLabel('Nội dung gửi cho nhân viên').fill(message);
      await mobile.getByRole('button', { name: 'Gửi cho nhân viên' }).click();
      await mobile.waitForURL(/#\/messages\/[0-9a-f-]{36}$/);
      const threadId = new URL(mobile.url()).hash.split('/').at(-1);
      const queue = await apiCall('/operations/conversations?state=active&owner=any', support);
      // One support thread per account (V57): the order travels with the message, not with the thread.
      expect(queue).toEqual(expect.arrayContaining([expect.objectContaining({ id: threadId, last_message: message })]));
      const detail = await apiCall('/conversations/' + threadId, support);
      expect(detail.messages.at(-1)).toMatchObject({ body: message, order_number: current.order_number });
    } finally {
      mobile.off('request', countAssistant);
    }
  });

  for (const [name, width] of [['máy tính', 1440], ['điện thoại', 390]]) {
    await check(name + (live ? ' nhận đoạn chính sách từ Gemini thật' : ' trả lời FAQ và kiểm cả phản hồi Gemini mô phỏng'), async () => {
      const p = await page(b, { width, height: 920, session: buyer });
      const pathname = '/api/v1' + answer;
      try {
        await open(p, 'messages/assistant');
        if (!live) {
          await ask(p, 'Thanh toán qua VNPAY thế nào?');
          await expect(p.getByRole('link', { name: 'Đọc hướng dẫn' })).toHaveAttribute('href', '#/messages/assistant?topic=payment');
          await p.route('**/api/v1/conversations/assistant/availability', (route) => route.fulfill({ json: { geminiEnabled: true } }));
          await p.route('**' + pathname, (route) => route.fulfill({ json: { kind: 'GEMINI', citations: [
            { id: 'payment:1', topicId: 'payment', title: 'Thanh toán và ví', excerpt: 'Nexus hỗ trợ VNPAY và thanh toán bằng số dư ví cho các đơn đủ điều kiện.' },
          ] } }));
          await p.reload({ waitUntil: 'domcontentloaded' });
        }

        await p.waitForLoadState('networkidle', { timeout: 12000 }).catch(() => {});
        const [response] = await Promise.all([
          p.waitForResponse((r) => new URL(r.url()).pathname === pathname),
          ask(p, 'Thanh toán qua VNPAY thế nào?'),
        ]);
        expect(response.status()).toBe(200);
        expect(await response.json()).toMatchObject({ kind: 'GEMINI', citations: expect.arrayContaining([expect.objectContaining({ topicId: 'payment' })]) });
        const citation = p.getByRole('link', { name: 'Thanh toán và ví' });
        await expect(citation).toHaveAttribute('href', '#/messages/assistant?topic=payment');
        expect(await overflowX(p)).toBeLessThanOrEqual(1);
        await shot(p, 'assistant/' + width + (live ? '-live' : '-fixture'), false);
        await citation.click();
        await expect(p.getByRole('heading', { name: 'Thanh toán và ví' })).toBeVisible();

        if (!live) {
          await p.unroute('**' + pathname);
          await p.route('**' + pathname, (route) => route.fulfill({ status: 503, json: { code: 'QA_UNAVAILABLE' } }));
          await open(p, 'messages/assistant');
          const [fallback] = await Promise.all([
            p.waitForResponse((r) => new URL(r.url()).pathname === pathname),
            ask(p, 'Thanh toán qua VNPAY thế nào?'),
          ]);
          expect(fallback.status()).toBe(503);
          await expect(p.getByRole('link', { name: 'Đọc hướng dẫn' })).toHaveAttribute('href', '#/messages/assistant?topic=payment');
          await expect(p.getByRole('button', { name: 'Gặp nhân viên' })).toBeEnabled();
        }
      } finally {
        await p.context().close();
      }
    });
  }
} finally {
  await b.close();
  writeEvidence('assistant-qa.json', { mode: live ? 'live' : 'faq-and-fixture', failed: report.failed, checks: report.checks });
}
console.log(`${report.checks.length - report.failed}/${report.checks.length} assistant QA checks PASS`);
process.exitCode = report.failed ? 1 : 0;
