import { describe, expect, it } from 'vitest';
import { registrationBody } from './application';
describe('registration request boundaries', () => {
  it('never forwards arbitrary role/status fields submitted in a buyer form', () => {
    const form = new FormData(); form.set('email', 'buyer@example.invalid'); form.set('role', 'ADMIN'); form.set('status', 'ACTIVE');
    const body = registrationBody(form, false, 'INDIVIDUAL');
    expect(body.accountType).toBe('BUYER'); expect(body).not.toHaveProperty('role'); expect(body).not.toHaveProperty('application'); expect(body).not.toHaveProperty('status');
  });
  it('submits the seller application in the same request', () => {
    const form = new FormData(); form.set('shopName', 'Demo shop');
    expect(registrationBody(form, true, 'BUSINESS')).toMatchObject({ accountType: 'SELLER', application: { shopName: 'Demo shop', applicantType: 'BUSINESS' } });
  });
});
