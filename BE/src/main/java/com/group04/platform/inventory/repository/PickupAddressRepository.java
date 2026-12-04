package com.group04.platform.inventory.repository;

import com.group04.platform.inventory.model.PickupAddress;
import com.group04.platform.platform.Failure;
import com.group04.platform.platform.jdbc.Sql;
import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

@Repository
public class PickupAddressRepository {
    private static final RowMapper<PickupAddress> ROW = (rs, n) -> new PickupAddress(Sql.uuid(rs, "id"), Sql.uuid(rs, "user_id"), rs.getString("label"), rs.getString("contact_name"),
        rs.getString("contact_phone"), rs.getString("address_line"), rs.getBoolean("is_default"), rs.getBoolean("is_active"), Sql.instant(rs, "created_at"), Sql.instant(rs, "updated_at"),
        rs.getString("province_code"), rs.getString("province_name"), rs.getString("ward_code"), rs.getString("ward_name"), rs.getString("street_line"));

    /** The address with the names of its province and ward (empty for an old free-text row). */
    private static final String SELECT = "select a.*, p.name province_name, w.name ward_name from user_addresses a left join admin_wards w on w.code=a.ward_code and w.province_code=a.province_code left join admin_provinces p on p.code=a.province_code ";

    private final JdbcTemplate jdbc;

    public PickupAddressRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public List<PickupAddress> ofUser(UUID user) { return jdbc.query(SELECT + "where a.user_id=? order by a.is_default desc,a.created_at", ROW, user); }

    public boolean hasNoActive(UUID user) { return jdbc.queryForObject("select count(*) from user_addresses where user_id=? and is_active", Integer.class, user) == 0; }

    /** The names of a ward and its province, or null when the pair is not in the administrative tables. */
    public String[] geoNames(String provinceCode, String wardCode) {
        var rows = jdbc.query("select p.name, w.name from admin_wards w join admin_provinces p on p.code=w.province_code where w.code=? and w.province_code=?", (rs, n) -> new String[] {rs.getString(1), rs.getString(2)}, wardCode, provinceCode);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    public PickupAddress insert(UUID user, String label, String contactName, String phone, String address, boolean isDefault, String provinceCode, String wardCode, String street) {
        UUID id = jdbc.queryForObject("insert into user_addresses(user_id,label,contact_name,contact_phone,address_line,is_default,province_code,ward_code,street_line) values(?,?,?,?,?,?,?,?,?) returning id", UUID.class,
            user, label, contactName, phone, address, isDefault, provinceCode, wardCode, street);
        return find(id);
    }

    public PickupAddress lockOwned(UUID id, UUID user) { return one(jdbc.query(SELECT + "where a.id=? and a.user_id=? for update of a", ROW, id, user)); }

    public void update(UUID id, String label, String contactName, String phone, String address, boolean active, String provinceCode, String wardCode, String street) {
        jdbc.update("update user_addresses set label=?,contact_name=?,contact_phone=?,address_line=?,is_active=?,province_code=?,ward_code=?,street_line=?,updated_at=clock_timestamp() where id=?",
            label, contactName, phone, address, active, provinceCode, wardCode, street, id);
    }

    public PickupAddress find(UUID id) { return one(jdbc.query(SELECT + "where a.id=?", ROW, id)); }

    public void lockActiveOwned(UUID id, UUID user) {
        if (jdbc.queryForList("select id from user_addresses where id=? and user_id=? and is_active for update", UUID.class, id, user).isEmpty()) throw Failure.missing();
    }

    public void clearDefault(UUID user) { jdbc.update("update user_addresses set is_default=false,updated_at=clock_timestamp() where user_id=? and is_default", user); }

    public void setDefault(UUID id) { jdbc.update("update user_addresses set is_default=true,updated_at=clock_timestamp() where id=?", id); }

    public PickupAddress sharedDefault(UUID seller) { return one(jdbc.query(SELECT + "where a.user_id=? and a.is_default and a.is_active for share of a", ROW, seller)); }

    private static PickupAddress one(List<PickupAddress> rows) {
        if (rows.isEmpty()) throw Failure.missing();
        return rows.getFirst();
    }
}
