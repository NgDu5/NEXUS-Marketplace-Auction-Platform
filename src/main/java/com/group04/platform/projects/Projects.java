package com.group04.platform.projects;

import java.util.List;

/** Read facade used by other modules; writes remain inside the projects module. */
public interface Projects {
    List<ProjectView> list(int page, int size);
    long count();
}
