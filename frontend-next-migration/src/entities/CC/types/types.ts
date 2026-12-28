type Status = 'draft' | 'published' | 'archived';

export interface CCHero {
    cc_hero_image: string | null;
}

export interface CCEventDirectus {
    id: number;
    status: Status;
    start_date: string | null;
    end_date: string | null;
    translations: {
        languages_code: string;
        event_title: string | null;
        event_description: string | null;
    }[];
}

export interface CCScheduleDirectus {
    status: Status;
    translations?: {
        languages_code: string;
        schedule: string | null;
    }[];
}

export interface CCEvent {
    id: number;
    startDate: string;
    endDate: string | null;
    title: string | null;
    description: string | null;
}
