package com.group04.platform.aftersales.service;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class AssistantMaskingTest {
    @Test
    void removesWhatIdentifiesAPersonOrPaysForSomething() {
        String masked = AssistantMasking.mask("Gọi 0912 345 678 hoặc +84 912-345-678, mail khach@example.invalid, xem https://shop.example/abc, thẻ 4111 1111 1111 1111", 500);
        assertThat(masked).doesNotContain("0912", "345", "khach@", "shop.example", "4111");
        assertThat(masked).contains("[số điện thoại]", "[email]", "[liên kết]", "[số]");
    }

    @Test
    void keepsOrderNumbersAndOrdinaryAmountsBecauseTheyMeanNothingOutsideNexus() {
        String masked = AssistantMasking.mask("Đơn NX-037B3C30-A35 giá 1.500.000 ₫ còn 3 cái, mã 998877", 500);
        assertThat(masked).isEqualTo("Đơn NX-037B3C30-A35 giá 1.500.000 ₫ còn 3 cái, mã 998877");
    }

    @Test
    void cutsTheLengthDropsControlCharactersAndToleratesNull() {
        assertThat(AssistantMasking.mask("a".repeat(900), 600)).hasSize(600);
        assertThat(AssistantMasking.mask("xin\u0000chào\u0007 bạn", 100)).isEqualTo("xin chào  bạn");
        assertThat(AssistantMasking.mask(null, 10)).isEmpty();
    }
}
