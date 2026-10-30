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
        rs.getString("contact_phone"), rs.getString("address_line"), rs.getBoolean("is_default"), rs.getBoolean("is_active"), Sql.instant(rs, "created_at"), Sql.instant(rs, "updated_at"));

    private final JdbcTemplate jdbc;

    public PickupAddressRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public List<PickupAddress> ofUser(UUID user) { return jdbc.query("select * from user_addresses where user_id=? order by is_default desc,created_at", ROW, user); }

    public boolean hasNoActive(UUID user) { return jdbc.queryForObject("select count(*) from user_addresses where user_id=? and is_active", Integer.class, user) == 0; }

    public PickupAddress insert(UUID user, String label, String contactName, String phone, String address, boolean isDefault) {
        return jdbc.queryForObject("insert into user_addresses(user_id,label,contact_name,contact_phone,address_line,is_default) values(?,?,?,?,?,?) returning *", ROW, user, label, contactName, phone, address, isDefault);
    }

    public PickupAddress lockOwned(UUID id, UUID user) { return one(jdbc.query("select * from user_addresses where id=? and user_id=? for update", ROW, id, user)); }

    public void update(UUID id, String label, String contactName, String phone, String address, boolean active) {
        jdbc.update("update user_addresses set label=?,contact_name=?,contact_phone=?,address_line=?,is_active=?,updated_at=clock_timestamp() where id=?", label, contactName, phone, address, active, id);
    }

    public PickupAddress find(UUID id) { return one(jdbc.query("select * from user_addresses where id=?", ROW, id)); }

    public void lockActiveOwned(UUID id, UUID user) {
        if (jdbc.queryForList("select id from user_addresses where id=? and user_id=? and is_active for update", UUID.class, id, user).isEmpty()) throw Failure.missing();
    }

    public void clearDefault(UUID user) { jdbc.update("update user_addresses set is_default=false,updated_at=clock_timestamp() where user_id=? and is_default", user); }

    public void setDefault(UUID id) { jdbc.update("update user_addresses set is_default=true,updated_at=clock_timestamp() where id=?", id); }

    public PickupAddress sharedDefault(UUID seller) { return one(jdbc.query("select * from user_addresses where user_id=? and is_default and is_active for share", ROW, seller)); }

    private static PickupAddress one(List<PickupAddress> rows) {
        if (rows.isEmpty()) throw Failure.missing();
        return rows.getFirst();
    }
}
