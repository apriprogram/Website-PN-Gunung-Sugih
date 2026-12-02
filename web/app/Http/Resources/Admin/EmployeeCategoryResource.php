<?php

declare(strict_types=1);

namespace App\Http\Resources\Admin;

use App\Models\EmployeeCategory;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin EmployeeCategory */
class EmployeeCategoryResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => (string) $this->title,
            'sort' => $this->sort,
            'employeesCount' => $this->whenCounted('employees'),
        ];
    }
}
