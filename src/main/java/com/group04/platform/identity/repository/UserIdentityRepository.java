package com.group04.platform.identity.repository;

import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class UserIdentityRepository {
    private final JdbcTemplate jdbc;

    public UserIdentityRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public UUID userOf(String provider, String subject) {
        var ids = jdbc.queryForList("select user_id from user_identities where provider=? and subject=?", UUID.class, provider, subject);
        return ids.isEmpty() ? null : ids.getFirst();
    }

    public String subjectOf(String provider, UUID user) {
        var subjects = jdbc.queryForList("select subject from user_identities where provider=? and user_id=?", String.class, provider, user);
        return subjects.isEmpty() ? null : subjects.getFirst();
    }

    public void link(String provider, String subject, UUID user, String email) {
        jdbc.update("insert into user_identities(provider,subject,user_id,email) values(?,?,?,?)", provider, subject, user, email);
    }
}
