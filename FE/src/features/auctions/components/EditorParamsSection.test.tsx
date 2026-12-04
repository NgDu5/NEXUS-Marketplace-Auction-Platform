import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { EditorParamsSection } from './EditorParamsSection';
import { EditorProductSection } from './EditorProductSection';
import { EditorAside } from './EditorAside';
import { AuctionGuideHint } from './AuctionGuideHint';

function Harness({ initialPrice = '100000', estimatedValue = null }: { initialPrice?: string; estimatedValue?: string | null }) {
  const [eventId, setEventId] = useState('');
  const [price, setPrice] = useState(initialPrice);
  const [inc, setInc] = useState('10000');
  const [reserve, setReserve] = useState('');
  const [buyNow, setBuyNow] = useState('');
  const [autoRelist, setAutoRelist] = useState(0);

  return (
    <EditorParamsSection
      events={[]}
      quota={[]}
      eventId={eventId}
      setEventId={setEventId}
      price={price}
      setPrice={setPrice}
      inc={inc}
      setInc={setInc}
      reserve={reserve}
      setReserve={setReserve}
      buyNow={buyNow}
      setBuyNow={setBuyNow}
      autoRelist={autoRelist}
      setAutoRelist={setAutoRelist}
      maxRelist={5}
      estimatedValue={estimatedValue}
    />
  );
}

describe('EditorParamsSection money inputs and 130M buy-now cap', () => {
  it('allows typing 5+ digits without duplicating leading digits and formats on blur', () => {
    render(<Harness />);
    const startInput = screen.getByTestId('starting-price') as HTMLInputElement;
    expect(startInput.value).toBe('100.000');

    startInput.focus();
    fireEvent.focus(startInput);
    expect(startInput.value).toBe('100000');

    for (const next of ['2', '20', '200', '2000', '20000', '200000', '2000000']) {
      fireEvent.change(startInput, { target: { value: next, selectionStart: next.length } });
      expect(startInput.value).toBe(next);
    }
    expect(screen.getByTestId('starting-price-preview')).toHaveTextContent('2.000.000 ₫');

    fireEvent.blur(startInput);
    expect(startInput.value).toBe('2.000.000');
  });

  it('caps start/reserve at 100M, allows buy-now up to 130M, and protects 130% quick-fill', () => {
    render(<Harness />);
    const buyNow = screen.getByTestId('buy-now-price') as HTMLInputElement;

    // 130% quick-fill updates controlled buyNow input cleanly
    fireEvent.click(screen.getByTestId('buy-now-130'));
    expect(buyNow.value).toBe('130.000');

    // Buy-now allows up to 130.000.000 ₫ without error, and warns above 130.000.000 ₫ on Enter/blur
    buyNow.focus();
    fireEvent.focus(buyNow);
    fireEvent.change(buyNow, { target: { value: '130000000', selectionStart: 9 } });
    fireEvent.keyDown(buyNow, { key: 'Enter' });
    expect(screen.queryByTestId('buy-now-price-limit-error')).toBeNull();
    fireEvent.change(buyNow, { target: { value: '135000000', selectionStart: 9 } });
    fireEvent.blur(buyNow);
    expect(screen.getByTestId('buy-now-price-limit-error')).toHaveTextContent('Giá trị tối đa 130.000.000 ₫.');

    // User can type up to 9 digits in reserve; 10th digit is rejected with shake + red border
    const reserve = screen.getByTestId('reserve-price') as HTMLInputElement;
    reserve.focus();
    fireEvent.focus(reserve);
    fireEvent.change(reserve, { target: { value: '500000000', selectionStart: 9 } });
    expect(reserve.value).toBe('500000000');
    fireEvent.change(reserve, { target: { value: '5000000000', selectionStart: 10 } });
    expect(reserve.value).toBe('500000000');
    expect(reserve).toHaveAttribute('data-limit-exceeded', 'digits');
    expect(screen.getByTestId('reserve-price-limit-error')).toHaveTextContent('Chỉ nhập tối đa 9 chữ số.');

    // On blur with > 100M, reserve warns with 100.000.000 limit
    fireEvent.blur(reserve);
    expect(reserve.value).toBe('500.000.000');
    expect(reserve).toHaveAttribute('data-limit-exceeded', 'amount');
    expect(screen.getByTestId('reserve-price-limit-error')).toHaveTextContent('Giá trị tối đa 100.000.000 ₫.');

    // At 100.000.000 starting price, 130% quick-fill (= 130.000.000 ₫) stays enabled; > 100M disables it
    const startInput = screen.getByTestId('starting-price') as HTMLInputElement;
    startInput.focus();
    fireEvent.focus(startInput);
    fireEvent.change(startInput, { target: { value: '100000000', selectionStart: 9 } });
    expect(screen.getByTestId('buy-now-130')).toBeEnabled();
    expect(screen.getByTestId('buy-now-130')).toHaveTextContent('130.000.000 ₫');

    fireEvent.change(startInput, { target: { value: '105000000', selectionStart: 9 } });
    expect(screen.getByTestId('buy-now-130')).toBeDisabled();
  });

  it('displays product estimated_value reference and AuctionGuideHint tooltip', () => {
    const product = {
      title: 'Dây da thủ công',
      sku_code: 'KEYBOARD-01',
      main_image_ref: '/img.webp',
      available_quantity: 2,
      description: '',
      estimated_value: '10000000',
    };
    render(
      <>
        <AuctionGuideHint />
        <EditorProductSection id="draft-1" candidates={[]} productId="p1" setProductId={() => undefined} product={product} pending={false} error={null} />
        <Harness estimatedValue="10000000" />
        <EditorAside product={product} price="1000000" inc="50000" event={undefined} />
      </>,
    );

    expect(screen.getByTestId('selected-product-estimate')).toHaveTextContent('10.000.000 ₫');
    expect(screen.getByTestId('aside-estimate')).toHaveTextContent('10.000.000 ₫');
    expect(screen.getByTestId('estimate-reference')).toHaveTextContent('Giá trị ước tính sản phẩm: 10.000.000 ₫');
    expect(screen.getByTestId('estimate-reference')).toHaveTextContent('1.000.000 ₫ – 10.000.000 ₫');

    const trigger = screen.getByTestId('auction-guide-trigger');
    fireEvent.mouseEnter(trigger);
    expect(screen.getByTestId('auction-guide-tooltip')).toHaveTextContent('Hướng dẫn tạo phiên đấu giá');
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByTestId('auction-guide-tooltip')).toBeNull();
  });
});

