package com.group04.platform.catalog.controller;

import com.group04.platform.catalog.dto.SavedSearchDtos.AlertSetting;
import com.group04.platform.catalog.dto.SavedSearchDtos.Item;
import com.group04.platform.catalog.dto.SavedSearchDtos.Removed;
import com.group04.platform.catalog.dto.SavedSearchDtos.Save;
import com.group04.platform.catalog.service.SavedSearchService;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Tìm kiếm đã lưu")
@RestController
@RequestMapping("/api/v1/me/saved-searches")
class SavedSearchController {
    private final SavedSearchService searches;
    SavedSearchController(SavedSearchService searches) { this.searches = searches; }

    @GetMapping List<Item> list() { return searches.list(); }
    @PostMapping @ResponseStatus(HttpStatus.CREATED)
    Item create(@RequestBody Save request) { return searches.create(request); }
    @PutMapping("/{id}") Item update(@PathVariable UUID id, @RequestBody Save request) { return searches.update(id, request); }
    @PatchMapping("/{id}/alerts")
    Item alerts(@PathVariable UUID id, @RequestBody AlertSetting request) { return searches.alerts(id, request); }
    @DeleteMapping("/{id}")
    Removed delete(@PathVariable UUID id) {
        searches.delete(id);
        return new Removed(true);
    }
}
