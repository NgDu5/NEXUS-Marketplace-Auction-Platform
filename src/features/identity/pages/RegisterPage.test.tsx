import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { RegisterPage } from './RegisterPage';
import { renderWithQuery } from '../../../test/renderWithQuery';
afterEach(()=>{cleanup();vi.unstubAllGlobals();});
describe('registration form',()=>{
  it('submits a buyer account without granting a role or logging it in',async()=>{
    const fetcher=vi.fn().mockResolvedValue(new Response('{"message":"Đã tạo tài khoản thử nghiệm"}',{status:200}));
    vi.stubGlobal('fetch',fetcher);renderWithQuery(<RegisterPage seller={false}/>);
    fireEvent.change(screen.getByLabelText('Họ tên'),{target:{value:'Fake buyer'}});
    fireEvent.change(screen.getByLabelText('Email'),{target:{value:'fake@identity-tests.invalid'}});
    fireEvent.change(screen.getByLabelText('Số điện thoại'),{target:{value:'0900000000'}});
    fireEvent.change(screen.getByLabelText('Mật khẩu'),{target:{value:'FakeTestOnly!2026'}});
    fireEvent.submit(screen.getByRole('button',{name:'Đăng ký'}).closest('form')!);
    expect(await screen.findByRole('status')).toHaveTextContent('Đã tạo tài khoản thử nghiệm');
    await waitFor(()=>expect(fetcher).toHaveBeenCalledOnce());
    const body=JSON.parse(fetcher.mock.calls[0][1].body as string) as Record<string,unknown>;
    expect(body.accountType).toBe('BUYER');expect(body).not.toHaveProperty('role');expect(body).not.toHaveProperty('application');
    expect(screen.getAllByRole('link',{name:'Đăng nhập'})[0]).toHaveAttribute('href','#/login');
  });
  it('requires application fields when registering as a seller',()=>{
    renderWithQuery(<RegisterPage seller/>);
    expect(screen.getByLabelText('Tên shop')).toBeRequired();
    expect(screen.getByLabelText('Địa chỉ lấy hàng')).toBeRequired();
    expect(screen.getByLabelText('CCCD/CMND')).toBeRequired();
  });
});
