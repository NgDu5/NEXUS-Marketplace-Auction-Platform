package com.group04.platform.identity.repository;

import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class ConsentRepository {
    private final JdbcTemplate jdbc;

    public ConsentRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public List<String> accepted(UUID user, String version) {
        return jdbc.queryForList("select document from user_consents where user_id=? and version=? order by document", String.class, user, version);
    }

    public void accept(UUID user, String document, String version) {
        jdbc.update("insert into user_consents(user_id,document,version) values(?,?,?) on conflict do nothing", user, document, version);
    }
}
