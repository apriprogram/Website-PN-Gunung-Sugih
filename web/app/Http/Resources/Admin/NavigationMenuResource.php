<?php

declare(strict_types=1);

namespace App\Http\Resources\Admin;

use App\Models\NavigationMenu;
use App\Models\Page;
use App\Services\NavigationMenuService;
use App\Support\MenuUrl;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin NavigationMenu */
class NavigationMenuResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        $url = MenuUrl::resolve($this->resource);
        $linkType = NavigationMenuService::linkType($this->resource);

        return [
            'id' => $this->id,
            'parentId' => (int) $this->parent_id,
            'name' => trim((string) $this->menu_name),
            'slug' => $this->menu_slug,
            'linkType' => $linkType,
            'linkTypeLabel' => NavigationMenuService::LINK_TYPES[$linkType],
            'pageId' => (int) $this->menu_data > 0 ? (int) $this->menu_data : null,
            'page' => $this->whenLoaded('page', fn (): ?array => $this->page instanceof Page
                ? ['id' => $this->page->id_pages, 'title' => $this->page->judul, 'status' => (int) $this->page->status]
                : null),
            'externalLink' => $this->menu_external_link !== null && trim($this->menu_external_link) !== '' ? trim($this->menu_external_link) : null,
            'url' => $url,
            'href' => $url === '#' ? null : (str_starts_with($url, '/') ? url($url) : $url),
            'newTab' => (int) $this->new_tab === 1,
            'opensNewTab' => MenuUrl::opensNewTab($this->resource, $url),
            'status' => (int) $this->menu_status,
            'parent' => $this->whenLoaded('parent', fn (): ?array => $this->parent instanceof NavigationMenu
                ? ['id' => $this->parent->id, 'name' => trim((string) $this->parent->menu_name)]
                : null),
            'childrenCount' => $this->whenCounted('children'),
            'date' => $this->menu_date?->toIso8601String(),
            'updatedAt' => ($this->updated_at ?? $this->menu_date)?->toIso8601String(),
        ];
    }

    /**
     * Ubah pohon dari NavigationMenuService::tree() menjadi array untuk frontend.
     *
     * @param  list<array{menu: NavigationMenu, depth: int, orphan: bool, matched: bool, children: list<array<string, mixed>>}>  $nodes
     * @return list<array<string, mixed>>
     */
    public static function tree(array $nodes): array
    {
        return array_map(static fn (array $node): array => [
            ...self::make($node['menu'])->resolve(),
            'depth' => $node['depth'],
            'orphan' => $node['orphan'],
            'matched' => $node['matched'],
            'childrenCount' => count($node['children']),
            'children' => self::tree($node['children']),
        ], $nodes);
    }
}
