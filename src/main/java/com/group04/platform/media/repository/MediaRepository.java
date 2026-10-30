package com.group04.platform.media.repository;

import com.group04.platform.media.model.MediaFile;
import com.group04.platform.platform.jdbc.Sql;
import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class MediaRepository {

    private final JdbcTemplate jdbc;

    public MediaRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public UUID insert(UUID owner, String contentType, byte[] data, String sha256) {
        return jdbc.queryForObject("insert into media_files(owner_id,content_type,size_bytes,sha256,data) values(?,?,?,?,?) returning id", UUID.class, owner, contentType, data.length, sha256, data);
    }

    public int countOf(UUID owner) { return jdbc.queryForObject("select count(*) from media_files where owner_id=?", Integer.class, owner); }

    public MediaFile find(UUID id) {
        List<MediaFile> rows = jdbc.query("select id,content_type,data from media_files where id=?", (rs, n) -> new MediaFile(Sql.uuid(rs, "id"), rs.getString("content_type"), rs.getBytes("data")), id);
        return rows.isEmpty() ? null : rows.getFirst();
    }

    public boolean ownedBy(UUID id, UUID owner) { return jdbc.queryForObject("select count(*) from media_files where id=? and owner_id=?", Integer.class, id, owner) > 0; }
}
