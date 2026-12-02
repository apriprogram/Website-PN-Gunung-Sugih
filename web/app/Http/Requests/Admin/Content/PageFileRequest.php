<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin\Content;

use App\Http\Requests\Admin\Content\Concerns\ValidatesContent;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\UploadedFile;

/** Validasi unggah lampiran dokumen halaman (`tb_files`), satu atau beberapa berkas sekaligus. */
class PageFileRequest extends FormRequest
{
    use ValidatesContent {
        messages as baseMessages;
    }

    public const MAX_FILES = 10;

    public const EXTENSIONS = 'pdf,doc,docx,xls,xlsx,ppt,pptx,zip,rar,jpg,jpeg,png';

    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'files' => ['required', 'array', 'min:1', 'max:'.self::MAX_FILES],
            'files.*' => ['required', 'file', 'mimes:'.self::EXTENSIONS, 'extensions:'.self::EXTENSIONS, 'max:20480'],
        ];
    }

    /** @return array<string, string> */
    public function attributes(): array
    {
        return [
            'files' => 'berkas',
            'files.*' => 'berkas :position',
        ];
    }

    /** @return array<string, string|array<string, string>> */
    public function messages(): array
    {
        return [
            ...$this->baseMessages(),
            'files.*.max' => ':Attribute maksimal 20 MB.',
        ];
    }

    /** @return list<UploadedFile> */
    public function uploadedFiles(): array
    {
        return array_values(array_filter(
            (array) $this->file('files', []),
            static fn (mixed $file): bool => $file instanceof UploadedFile,
        ));
    }
}
