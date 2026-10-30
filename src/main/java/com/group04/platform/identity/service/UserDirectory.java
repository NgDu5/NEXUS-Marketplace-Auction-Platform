package com.group04.platform.identity.service;

import com.group04.platform.identity.model.Contact;
import com.group04.platform.identity.repository.UserRepository;
import java.util.UUID;
import org.springframework.stereotype.Service;

@Service
@org.springframework.modulith.NamedInterface("api")
public class UserDirectory {
    private final UserRepository users;

    UserDirectory(UserRepository users) { this.users = users; }

    public Contact contact(UUID id) { return users.contact(id); }
}
