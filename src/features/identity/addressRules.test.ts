import { describe, expect, it } from 'vitest';
import { nameProblem, phoneProblem, streetProblem } from './addressRules';

describe('address rules', () => {
  it('accepts the ways people really write a Vietnamese address', () => {
    for (const ok of ['12 Nguyễn Huệ', '12/5 Lê Lợi', 'Thôn 3', 'Ấp Bình An', 'Số 8, ngõ 12 Láng Hạ', 'Lô A2 chung cư Hoàng Anh', 'Tổ dân phố Đoài', 'Công ty Mộc, đường số 7'])
      expect(streetProblem(ok), ok).toBeNull();
  });

  it('refuses what a courier cannot use', () => {
    for (const bad of ['x', '12345', 'asdfgh', 'aaaaa 12', 'sdfsdf qweqwe', '12 Lê Lợi <script>', 'Nguyễn'])
      expect(streetProblem(bad), bad).not.toBeNull();
  });

  it('wants a real mobile number and a name', () => {
    expect(phoneProblem('0901234567')).toBeNull();
    expect(phoneProblem('0123456789')).not.toBeNull();
    expect(phoneProblem('090123456')).not.toBeNull();
    expect(nameProblem('Nguyễn Văn A')).toBeNull();
    expect(nameProblem('@@@')).not.toBeNull();
  });
});
