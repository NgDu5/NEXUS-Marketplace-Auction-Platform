package com.group04.platform.identity.repository;

import com.group04.platform.identity.model.DeliveryTarget;
import com.group04.platform.identity.dto.AddressResponses.Address;
import com.group04.platform.identity.dto.AddressResponses.Province;
import com.group04.platform.identity.dto.AddressResponses.Ward;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.jdbc.Sql;
import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

@Repository
public class DeliveryAddressRepository {
    private static final String SELECT = "select a.id,a.label,a.recipient_name,a.recipient_phone,a.province_code,p.name province_name,a.ward_code,w.name ward_name,a.street_line,a.is_default,a.is_active from delivery_addresses a join admin_provinces p on p.code=a.province_code join admin_wards w on w.code=a.ward_code ";
    private static final RowMapper<Address> ROW = (rs, n) -> new Address(Sql.uuid(rs, "id"), rs.getString("label"), rs.getString("recipient_name"), rs.getString("recipient_phone"), rs.getString("province_code"),
        rs.getString("province_name"), rs.getString("ward_code"), rs.getString("ward_name"), rs.getString("street_line"),
        rs.getString("street_line") + ", " + rs.getString("ward_name") + ", " + rs.getString("province_name"), rs.getBoolean("is_default"), rs.getBoolean("is_active"));
    private static final RowMapper<DeliveryTarget> TARGET = (rs, n) -> new DeliveryTarget(Sql.uuid(rs, "id"), rs.getString("recipient_name"), rs.getString("recipient_phone"), rs.getString("province_code"),
        rs.getString("province_name"), rs.getString("ward_code"), rs.getString("ward_name"), rs.getString("street_line"));

    private final JdbcTemplate jdbc;

    public DeliveryAddressRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public List<Province> provinces() { return jdbc.query("select code,name,supported from admin_provinces order by supported desc,name", (rs, n) -> new Province(rs.getString("code"), rs.getString("name"), rs.getBoolean("supported"))); }

    public List<Ward> wards(String province) { return jdbc.query("select code,name from admin_wards where province_code=? and listed order by name", (rs, n) -> new Ward(rs.getString("code"), rs.getString("name")), province); }

    /** Province and ward names for a pair of codes, or null when they do not belong together. */
    public String[] geoNames(String provinceCode, String wardCode) {
        var rows = jdbc.query("select p.name, w.name from admin_wards w join admin_provinces p on p.code=w.province_code where w.code=? and w.province_code=?",
            (rs, n) -> new String[] {rs.getString(1), rs.getString(2)}, wardCode, provinceCode);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    public boolean supportedProvince(String code) { return jdbc.queryForObject("select count(*) from admin_provinces where code=? and supported", Integer.class, code) > 0; }

    public boolean wardInProvince(String ward, String province) { return jdbc.queryForObject("select count(*) from admin_wards where code=? and province_code=?", Integer.class, ward, province) > 0; }

    public boolean currentWard(String ward, String province) {
        return Boolean.TRUE.equals(jdbc.queryForObject(
            "select exists(select 1 from admin_wards where code=? and province_code=? and listed)", Boolean.class, ward, province));
    }

    public List<Address> ofUser(UUID user) { return jdbc.query(SELECT + "where a.user_id=? order by a.is_active desc,a.is_default desc,a.created_at", ROW, user); }

    public Address find(UUID id) { return one(jdbc.query(SELECT + "where a.id=?", ROW, id)); }

    public boolean hasNoActive(UUID user) { return jdbc.queryForObject("select count(*) from delivery_addresses where user_id=? and is_active", Integer.class, user) == 0; }

    public boolean hasDefault(UUID user) { return jdbc.queryForObject("select count(*) from delivery_addresses where user_id=? and is_default and is_active", Integer.class, user) > 0; }

    public UUID insert(UUID user, String label, String recipient, String phone, String province, String ward, String street, boolean isDefault) {
        return jdbc.queryForObject("insert into delivery_addresses(user_id,label,recipient_name,recipient_phone,province_code,ward_code,street_line,is_default) values(?,?,?,?,?,?,?,?) returning id", UUID.class,
            user, label, recipient, phone, province, ward, street, isDefault);
    }

    public Address lockOwned(UUID id, UUID user) {
        jdbc.queryForList("select id from delivery_addresses where id=? and user_id=? for update", UUID.class, id, user).stream().findFirst().orElseThrow(Failure::missing);
        return find(id);
    }

    public void update(UUID id, String label, String recipient, String phone, String province, String ward, String street) {
        jdbc.update("update delivery_addresses set label=?,recipient_name=?,recipient_phone=?,province_code=?,ward_code=?,street_line=?,updated_at=clock_timestamp() where id=?", label, recipient, phone, province, ward, street, id);
    }

    public void clearDefault(UUID user) { jdbc.update("update delivery_addresses set is_default=false,updated_at=clock_timestamp() where user_id=? and is_default", user); }

    public void setDefault(UUID id) { jdbc.update("update delivery_addresses set is_default=true,updated_at=clock_timestamp() where id=?", id); }

    public void deactivate(UUID id) { jdbc.update("update delivery_addresses set is_active=false,is_default=false,updated_at=clock_timestamp() where id=?", id); }

    public DeliveryTarget sharedActive(UUID id, UUID user) {
        return one(jdbc.query("select a.id,a.recipient_name,a.recipient_phone,a.province_code,p.name province_name,a.ward_code,w.name ward_name,a.street_line from delivery_addresses a join admin_provinces p on p.code=a.province_code join admin_wards w on w.code=a.ward_code where a.id=? and a.user_id=? and a.is_active for share of a", TARGET, id, user));
    }

    public DeliveryTarget defaultOrLatest(UUID user) {
        var rows = jdbc.query("select a.id,a.recipient_name,a.recipient_phone,a.province_code,p.name province_name,a.ward_code,w.name ward_name,a.street_line from delivery_addresses a join admin_provinces p on p.code=a.province_code join admin_wards w on w.code=a.ward_code where a.user_id=? and a.is_active order by a.is_default desc,a.created_at desc limit 1 for share of a", TARGET, user);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    private static <T> T one(List<T> rows) {
        if (rows.isEmpty()) throw Failure.missing();
        return rows.getFirst();
    }
}
