import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { SupportReviewPage } from './SupportReviewPage';
import { renderWithQuery } from '../../../test/renderWithQuery';
afterEach(()=>{cleanup();vi.unstubAllGlobals();});
it('posts approval and refreshes the application result',async()=>{
  let approved=false;
  const fetcher=vi.fn().mockImplementation(async(url:string)=>{
    if(url.endsWith('/approve')){approved=true;return new Response('{"status":"APPROVED"}',{status:200});}
    return new Response(JSON.stringify([{applicant_id:'fake',applicant_name:'Fake seller',applicant_email:'fake@identity-tests.invalid',application:{id:'application',shop_name:'Fake shop',status:approved?'APPROVED':'SUBMITTED',pickup_address:'Fake address',identity_number_masked:'•••000',payout_account_masked:'•••0000'}}]),{status:200});
  });
  vi.stubGlobal('fetch',fetcher);renderWithQuery(<SupportReviewPage/>);
  fireEvent.click(await screen.findByRole('button',{name:'Duyệt hồ sơ Fake shop'}));
  expect(await screen.findByText('Trạng thái: APPROVED')).toBeInTheDocument();
  expect(fetcher.mock.calls.some(c=>(c[0] as string).endsWith('/application/approve'))).toBe(true);
  expect(screen.queryByRole('button',{name:'Duyệt hồ sơ Fake shop'})).not.toBeInTheDocument();
});
