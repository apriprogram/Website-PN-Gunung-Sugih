import { ArrowDown, ArrowUp, GripVertical } from 'lucide-react';
import type { DragEvent, ReactNode } from 'react';
import { useState } from 'react';

import { IconButton } from '@/components/ui/icon-button';
import { cn } from '@/lib/cn';

interface Props<T> {
    items: T[];
    onChange: (items: T[]) => void;
    getKey: (item: T) => number | string;
    /** Nama item untuk pengumuman pembaca layar & label tombol. */
    getLabel: (item: T) => string;
    renderItem: (item: T, index: number) => ReactNode;
}

function move<T>(items: T[], from: number, to: number): T[] {
    if (from === to || to < 0 || to >= items.length) return items;
    const next = [...items];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    return next;
}

/**
 * Daftar yang dapat diurutkan tanpa library tambahan: tombol naik/turun (HP & keyboard)
 * serta seret-lepas HTML5 di desktop.
 */
export function SortableList<T>({ items, onChange, getKey, getLabel, renderItem }: Props<T>) {
    const [dragIndex, setDragIndex] = useState<number | null>(null);
    const [announcement, setAnnouncement] = useState('');

    const moveTo = (from: number, to: number) => {
        if (to < 0 || to >= items.length) return;
        onChange(move(items, from, to));
        setAnnouncement(`${getLabel(items[from])} dipindah ke urutan ${to + 1} dari ${items.length}.`);
    };

    const onDragOver = (event: DragEvent<HTMLLIElement>, index: number) => {
        if (dragIndex === null) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
        if (index !== dragIndex) {
            onChange(move(items, dragIndex, index));
            setDragIndex(index);
        }
    };

    return (
        <>
            <ol className="flex flex-col gap-2">
                {items.map((item, index) => (
                    <li
                        key={getKey(item)}
                        draggable
                        onDragStart={(event) => {
                            setDragIndex(index);
                            event.dataTransfer.effectAllowed = 'move';
                            event.dataTransfer.setData('text/plain', String(getKey(item)));
                        }}
                        onDragOver={(event) => onDragOver(event, index)}
                        onDrop={(event) => event.preventDefault()}
                        onDragEnd={() => {
                            if (dragIndex !== null) setAnnouncement(`${getLabel(items[dragIndex])} berada di urutan ${dragIndex + 1}.`);
                            setDragIndex(null);
                        }}
                        className={cn(
                            'flex items-center gap-2 rounded-2xl bg-surface p-2 pr-1.5 ring-1 ring-line ring-inset transition-colors sm:gap-3 sm:p-2.5',
                            dragIndex === index && 'bg-surface-muted ring-2 ring-primary/40',
                        )}
                    >
                        <GripVertical className="hidden size-4 shrink-0 cursor-grab text-subtle sm:block" aria-hidden />
                        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-surface-muted text-xs font-semibold text-muted tabular-nums">
                            {index + 1}
                        </span>
                        <div className="min-w-0 flex-1">{renderItem(item, index)}</div>
                        <div className="flex shrink-0 items-center">
                            <IconButton
                                label={`Naikkan ${getLabel(item)}`}
                                icon={<ArrowUp />}
                                size="md"
                                disabled={index === 0}
                                onClick={() => moveTo(index, index - 1)}
                            />
                            <IconButton
                                label={`Turunkan ${getLabel(item)}`}
                                icon={<ArrowDown />}
                                size="md"
                                disabled={index === items.length - 1}
                                onClick={() => moveTo(index, index + 1)}
                            />
                        </div>
                    </li>
                ))}
            </ol>
            <p className="sr-only" aria-live="polite">
                {announcement}
            </p>
        </>
    );
}
