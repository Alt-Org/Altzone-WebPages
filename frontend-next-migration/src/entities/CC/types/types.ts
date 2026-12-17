// CCHero is a singleton
export interface CCHero {
    id: string;
    cc_hero_image: string | null;
}

export interface CCEventTranslation {
    id: string;
    cc_events_id: string;
    languages_code: string;
    event_title: string | null;
    event_description: string | null;
}

export interface CCEventDirectus {
    id: string;
    status?: 'draft' | 'published' | 'archived' | null;
    date_created: string;
    date_updated: string | null;
    start_date: string | null;
    end_date: string | null;
    cc_events_translations: CCEventTranslation[];
}

export interface CCScheduleTranslation {
    id: string;
    cc_schedule_id: string;
    languages_code: string;
    schedule: string | null;
}

// also singleton, but uses translations
export interface CCScheduleDirectus {
    id: string;
    status?: 'draft' | 'published' | 'archived' | null;
    date_created: string;
    date_updated: string | null;
    cc_schedule_translations: CCScheduleTranslation[];
}

export interface CCDirectusSchema {
    cc_hero: CCHero;
    cc_events: CCEventDirectus[];
    cc_schedule: CCScheduleDirectus;
}

// Mapped data, localized
export interface CCEvent {
    startDate: string;
    endDate?: string;
    title?: string;
    description?: string;
}

export interface CCSchedule {
    schedule?: string;
}

export interface CCData {
    heroImageUrl?: string;
    events?: CCEvent[];
    schedule?: CCSchedule;
}
