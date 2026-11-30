package com.group04.platform.aftersales.service;

import java.text.Normalizer;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Pattern;

/**
 * Sorts what a customer writes to support into a topic, so staff can find and filter conversations. It runs on the platform's own rules (phrases, with or without accents) and sends nothing anywhere:
 * the words of a customer never leave the system. The topic with the most phrases found wins; with a tie the first in the list wins (the one that costs the customer more is listed first); nothing found is OTHER.
 * It is a label only: no decision, no money and no access depends on it.
 */
public final class SupportTopics {
    public static final String OTHER = "OTHER";
    public static final Map<String, String> LABEL = Map.of("DELIVERY", "Giao hàng", "REFUND", "Hoàn tiền, hủy và khiếu nại", "PAYMENT", "Thanh toán và ví", "AUCTION", "Đấu giá",
        "ACCOUNT", "Tài khoản", "PRODUCT", "Sản phẩm và giấy tờ", "COUPON", "Mã giảm giá", OTHER, "Khác");

    private static final Pattern DIACRITICS = Pattern.compile("\\p{M}");
    private static final Pattern NON_WORDS = Pattern.compile("[^a-z0-9]+");

    private record Rule(String topic, List<String> phrases) {}

    /** In priority order. Phrases are written without accents and in lower case; a phrase matches whole words. */
    private static final List<Rule> RULES = List.of(
        new Rule("REFUND", List.of("hoan tien", "hoan lai tien", "huy don", "yeu cau huy", "khieu nai", "doi tra", "tra hang", "doi hang", "hang hong", "hang loi", "bi hong", "bi vo", "hang vo", "thieu hang", "sai hang", "khong dung mo ta", "hang gia", "hang nhai")),
        new Rule("PAYMENT", List.of("thanh toan", "vnpay", "nap vi", "nap tien", "rut tien", "vi nexus", "so du", "bi tru tien", "tru tien", "chuyen khoan", "the ngan hang", "hoa don", "giao dich")),
        new Rule("DELIVERY", List.of("van chuyen", "giao hang", "van don", "ma van don", "chua nhan duoc", "khong nhan duoc", "bao gio giao", "khi nao giao", "don o dau", "ship", "ghn", "phi giao", "shipper", "nhan hang", "dia chi giao")),
        new Rule("AUCTION", List.of("dau gia", "dat gia", "lo dau gia", "phien dau gia", "thang dau gia", "thang lo", "gia khoi diem", "buoc gia", "gia cuoi", "bi vuot gia")),
        new Rule("COUPON", List.of("ma giam gia", "giam gia", "khuyen mai", "chien dich", "voucher", "coupon", "ma uu dai", "freeship", "mien phi van chuyen")),
        new Rule("ACCOUNT", List.of("dang nhap", "dang ky", "mat khau", "quen mat khau", "otp", "ma xac minh", "xac thuc", "tai khoan", "email", "so dien thoai", "bi khoa", "google")),
        new Rule("PRODUCT", List.of("san pham", "giay to", "chung tu", "nguon goc", "mo ta", "hinh anh", "tinh trang", "xuat xu", "niem dai", "dang ban", "kiem duyet", "tem", "ho so hien vat")));

    private SupportTopics() {}

    private static String normalize(String text) {
        var ascii = DIACRITICS.matcher(Normalizer.normalize(text.toLowerCase(Locale.ROOT), Normalizer.Form.NFD)).replaceAll("").replace('đ', 'd');
        return " " + NON_WORDS.matcher(ascii).replaceAll(" ").strip() + " ";
    }

    /** The topic of this text (one of the keys of {@link #LABEL}). */
    public static String of(String text) {
        if (text == null || text.isBlank()) return OTHER;
        String normalized = normalize(text);
        String best = OTHER;
        int bestScore = 0;
        for (Rule rule : RULES) {
            int score = 0;
            for (String phrase : rule.phrases()) if (normalized.contains(" " + phrase + " ")) score++;
            if (score > bestScore) { best = rule.topic(); bestScore = score; }
        }
        return best;
    }
}
