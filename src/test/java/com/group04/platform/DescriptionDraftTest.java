package com.group04.platform;

import static java.util.Map.of;

import com.group04.platform.support.NexusScenario;
import org.junit.jupiter.api.Test;

class DescriptionDraftTest extends NexusScenario {
    @Test
    void activeVipOrProCanPreviewOnlyValidatedProductFacts() {
        var seller = newSeller("draft-preview-seller");
        var buyer = newBuyer("draft-preview-buyer");
        var ceramics = sql("select id from categories where code='CERAMICS'");
        String endpoint = "/seller/program/description-draft";
        var input = of("categoryId", ceramics, "title", "Bình gốm", "condition", "USED",
            "attributes", of("material", "Gốm", "year", "1995"));
        check("A buyer cannot generate a seller description", raw("POST", endpoint, buyer.token(), input, null, null).status() == 403);
        check("A seller without a package cannot generate a description", raw("POST", endpoint, seller.token(), input, null, null).code().equals("PACKAGE_REQUIRED"));
        exec("insert into seller_packages(seller_id,package_code,started_at,expires_at,price_amount,purchase_reference) values('"
            + seller.id() + "','PRO',clock_timestamp()-interval '31 days',clock_timestamp()-interval '1 day',499000,'test:expired:" + seller.id() + "')");
        check("An expired package cannot generate a description", raw("POST", endpoint, seller.token(), input, null, null).code().equals("PACKAGE_REQUIRED"));
        exec("insert into seller_packages(seller_id,package_code,started_at,expires_at,price_amount,purchase_reference) values('"
            + seller.id() + "','VIP',clock_timestamp(),clock_timestamp()+interval '1 day',199000,'test:active:" + seller.id() + "')");

        String draft = post(endpoint, seller.token(), input).path("description").asString();
        check("The draft contains the actual title, condition and populated category fields", draft.startsWith("Bình gốm\nDanh mục: ")
            && draft.contains("Tình trạng: Đã qua sử dụng") && draft.contains("Chất liệu: Gốm") && draft.contains("Năm sản xuất: 1995")
            && !draft.contains("Xuất xứ:") && !draft.contains("Giấy tờ kèm theo:"));
        check("The draft is repeatable and creates no product", post(endpoint, seller.token(), input).path("description").asString().equals(draft)
            && sql("select count(*) from products where seller_id='" + seller.id() + "'").equals("0"));
        check("Unexpected attributes are rejected", raw("POST", endpoint, seller.token(),
            of("categoryId", ceramics, "title", "Bình gốm", "attributes", of("unknown", "value")), null, null).status() == 422);
    }
}
