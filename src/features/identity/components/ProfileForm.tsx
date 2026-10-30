import { identityKeys, updateProfile } from '../api';
import type { Profile, ProfileBody } from '../types';
import { ActionForm } from '../../../shared/ui/Actions';
import { Link } from '../../../shared/ui/Link';

export function ProfileForm({ me }: { me: Profile }) {
  return (
    <div className="lg:col-span-8 flex flex-col gap-6">
        <section className="rounded-xl bg-surface-container-low p-6 md:p-8">
          <h2 className="font-headline-md text-headline-md text-on-surface mb-6">Thông tin định danh & liên hệ</h2>
          <ActionForm refresh={[identityKeys.me]} label="Lưu thay đổi thông tin" icon="save" onSubmit={(b) => updateProfile(b as unknown as ProfileBody)} className="gap-5" buttonClass="nx-btn self-end uppercase tracking-wider">
            <label className="nx-label">Họ và tên đầy đủ *<input className="nx-input h-12" name="fullName" defaultValue={me.full_name} required autoComplete="name" /></label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5"><label className="nx-label">Số điện thoại Việt Nam *<input className="nx-input h-12" name="phone" defaultValue={me.phone} required inputMode="tel" pattern="0[0-9]{9}" autoComplete="tel" /></label><label className="nx-label">Email (đăng nhập)<input className="nx-input h-12 opacity-70" value={me.email} readOnly aria-readonly /></label></div>
          </ActionForm>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-4">Địa chỉ nhận hàng được quản lý trong <Link to="addresses" className="text-primary hover:underline">Sổ địa chỉ</Link>.</p>
        </section>
    </div>
  );
}
