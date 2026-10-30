package com.group04.platform;

import com.group04.platform.support.NexusScenario;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;

/** The delivery address form offers every province and city of Viet Nam with the wards that really belong to it; the label is optional. */
class AddressAdministrativeUnitsTest extends NexusScenario {
    private List<String> codes(JsonNode list) {
        var out = new ArrayList<String>();
        list.forEach((n) -> out.add(n.path("code").asString()));
        return out;
    }

    @Test
    void everyProvinceIsOfferedWithItsOwnWards() {
        String t = newBuyer("geo1").token();
        JsonNode provinces = get("/geo/provinces", t);
        check("G1 all 34 provinces and cities are offered and none is marked undeliverable", provinces.size() == 34 && provinces.valueStream().allMatch((p) -> p.path("supported").asBoolean()));
        check("G1 the four earlier demo provinces keep their codes", codes(provinces).containsAll(List.of("HN", "HCM", "DN", "CT")));
        check("G1 the dataset has the 3,321 official wards and communes, each in one province", sql("select count(*) from admin_wards where listed").equals("3321")
            && sql("select count(*) from admin_wards w left join admin_provinces p on p.code=w.province_code where p.code is null").equals("0"));
        JsonNode hcm = get("/geo/provinces/HCM/wards", t), hanoi = get("/geo/provinces/HN/wards", t);
        check("G1 a big city lists its official wards, never the retired demo ones", hcm.size() > 100 && codes(hcm).stream().noneMatch((c) -> c.startsWith("HCM-")) && hanoi.size() > 100);
        check("G1 the wards of one province are not the wards of another", codes(hcm).stream().noneMatch(codes(hanoi)::contains));
        String lastProvince = sql("select code from admin_provinces where code not in('HN','HCM','DN','CT') order by code desc limit 1");
        check("G1 a small province also has its wards", get("/geo/provinces/" + lastProvince + "/wards", t).size() > 0);
    }

    @Test
    void anAddressNeedsNoLabelAndKeepsOnlyRealPairs() {
        String t = newBuyer("geo2").token();
        String ward = get("/geo/provinces/DN/wards", t).get(0).path("code").asString();
        var body = map("recipientName", "Người nhận", "recipientPhone", "0900000031", "provinceCode", "DN", "wardCode", ward, "streetLine", "12 Bạch Đằng", "makeDefault", false);
        JsonNode saved = post("/me/addresses", t, body);
        check("G2 an address without a label is saved with the neutral default label", saved.path("label").asString().equals("Địa chỉ giao hàng") && saved.path("ward_code").asString().equals(ward));
        var other = new java.util.LinkedHashMap<>(body);
        other.put("wardCode", get("/geo/provinces/HN/wards", t).get(0).path("code").asString());
        check("G2 a ward of another province is still refused", raw("POST", "/me/addresses", t, other, null, null).status() == 422);
        var named = new java.util.LinkedHashMap<>(body);
        named.put("label", "Nhà riêng");
        check("G2 a label typed by an older client is still kept", post("/me/addresses", t, named).path("label").asString().equals("Nhà riêng"));
    }
}
