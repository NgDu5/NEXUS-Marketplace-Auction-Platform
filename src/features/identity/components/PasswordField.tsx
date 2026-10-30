import { STRENGTH_LABELS } from '../model';
import { Icon } from '../../../shared/ui/Icon';

export function PasswordField({ field, pw, setPw, show, setShow, score }: { field: string; pw: string; setPw: (value: string) => void; show: boolean; setShow: (show: boolean) => void; score: number }) {
  return (
    <>
      <label className="flex flex-col gap-space-xs"><span className="flex justify-between items-center font-label-md text-label-md text-on-surface"><span>Mật khẩu mới <span className="text-primary">*</span></span><span className="font-label-sm text-label-sm text-on-surface-variant">12–64 ký tự</span></span><span className="relative block"><input name="password" type={show ? 'text' : 'password'} required minLength={12} maxLength={64} autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} className={field + ' pr-11'} /><Icon name="lock" className="absolute left-3.5 top-3 text-outline text-[20px]" /><button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'} className="absolute right-3.5 top-3 text-on-surface-variant hover:text-on-surface"><Icon name={show ? 'visibility' : 'visibility_off'} /></button></span>
        <span className="mt-1 flex flex-col gap-1.5 p-space-sm rounded-lg bg-surface-container-lowest"><span className="flex items-center justify-between font-label-sm text-label-sm"><span className="text-on-surface-variant">Độ an toàn mật khẩu:</span><span className={score >= 3 ? 'text-tertiary font-semibold' : 'text-outline font-semibold'}>{pw.length < 12 ? 'Tối thiểu 12 ký tự' : STRENGTH_LABELS[score]}</span></span><span className="w-full h-1.5 flex gap-1">{[1, 2, 3, 4].map((n) => <span key={n} className={`h-full flex-1 rounded-full transition-colors duration-300 ${score >= n ? (score >= 3 ? 'bg-tertiary' : 'bg-primary') : 'bg-surface-bright'}`} />)}</span></span></label>
    </>
  );
}
