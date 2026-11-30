import { Notice } from './Feedback';

export function HighPriceNotice({ className = '', children }: { className?: string; children?: React.ReactNode }) {
  return <Notice tone="warn" title="Giá trên 10.000.000 ₫" className={className}>
    {children ?? 'Hãy kiểm tra lại giá và đính kèm hóa đơn, giấy chứng nhận hoặc ảnh chứng từ. Nhân viên kiểm tra kỹ hơn; giá cao bất thường so với giá trị thật có thể bị từ chối.'}
  </Notice>;
}
