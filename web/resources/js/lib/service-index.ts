/** Indeks Pelayanan Publik (IKM, IPAK, SPKP): tipe data & helper bersama admin dan website. */

export type IndexType = 'ikm' | 'ipak' | 'spkp';

export interface IndexEntry {
    type: IndexType;
    year: number;
    quarter: number;
    score: number;
    respondents: number | null;
    male: number | null;
    female: number | null;
    elements: (number | null)[];
    reportUrl: string | null;
    followUpUrl: string | null;
}

export interface IndexCategory {
    grade: string;
    label: string;
}

export interface SiteIndexEntry extends IndexEntry {
    percent: number;
    category: IndexCategory;
}

export interface SiteIndexType {
    key: IndexType;
    label: string;
    short: string;
    description: string;
    surveyUrl: string | null;
    entries: SiteIndexEntry[];
    latest: SiteIndexEntry | null;
    previous: SiteIndexEntry | null;
}

export interface ServiceIndexData {
    types: SiteIndexType[];
    elements: string[];
    hasData: boolean;
}

/** Sama dengan App\Support\ServiceIndex::GRADES (batas bawah skala 4). */
const GRADES: Record<IndexType, [number, string, string][]> = {
    ikm: [
        [3.5324, 'A', 'Sangat Baik'],
        [3.0644, 'B', 'Baik'],
        [2.6, 'C', 'Kurang Baik'],
        [1, 'D', 'Tidak Baik'],
    ],
    spkp: [
        [3.5324, 'A', 'Sangat Baik'],
        [3.0644, 'B', 'Baik'],
        [2.6, 'C', 'Kurang Baik'],
        [1, 'D', 'Tidak Baik'],
    ],
    ipak: [
        [3.26, 'A', 'Sangat Bersih'],
        [2.51, 'B', 'Bersih'],
        [1.76, 'C', 'Kurang Bersih'],
        [1, 'D', 'Tidak Bersih'],
    ],
};

export function indexCategory(type: IndexType, score: number): IndexCategory {
    const grade = GRADES[type].find(([min]) => score >= min) ?? GRADES[type][3];
    return { grade: grade[1], label: grade[2] };
}

export const QUARTER_LABEL = ['TW I', 'TW II', 'TW III', 'TW IV'];

export const quarterLabel = (quarter: number) => QUARTER_LABEL[quarter - 1] ?? `TW ${quarter}`;

/** 3,95 (desimal koma, gaya Indonesia). */
export const formatScore = (value: number) => value.toLocaleString('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const formatPercent = (value: number) => `${value.toLocaleString('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`;

export const toPercent = (score: number) => Math.round((score / 4) * 10000) / 100;

/** Warna badge per huruf mutu. */
export const GRADE_TONE: Record<string, string> = {
    A: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    B: 'bg-sky-50 text-sky-700 ring-sky-200',
    C: 'bg-amber-50 text-amber-700 ring-amber-200',
    D: 'bg-red-50 text-red-700 ring-red-200',
};
