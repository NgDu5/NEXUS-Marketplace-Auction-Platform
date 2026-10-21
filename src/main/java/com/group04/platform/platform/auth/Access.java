package com.group04.platform.platform.auth;

/** Compatibility facade for the shared identity authentication context. */
public final class Access {
    private final com.group04.platform.platform.Access delegate;

    public Access(com.group04.platform.platform.Access delegate) {
        this.delegate = delegate;
    }

    public com.group04.platform.platform.Actor actor() { return delegate.actor(); }
    public com.group04.platform.platform.Actor writing(String permission) { return delegate.writing(permission); }
}
