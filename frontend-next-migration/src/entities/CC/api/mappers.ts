import type { CCEvent, CCEventDirectus, CCScheduleDirectus } from '../types/types';

const locale = (lng: string) => (lng === 'fi' ? 'fi-FI' : 'en-US');

export const mapCCEvents = (events: CCEventDirectus[], lng: string): CCEvent[] =>
    events.flatMap(({ id, status, start_date, end_date, translations }) => {
        if (status !== 'published' || !start_date) return [];

        const translation = translations.find((item) => item.languages_code === locale(lng));
        if (!translation) return [];

        return [
            {
                id,
                startDate: start_date,
                endDate: end_date,
                title: translation.event_title,
                description: translation.event_description,
            },
        ];
    });

export const mapCCSchedule = (
    data: CCScheduleDirectus | undefined,
    lng: string,
    preview: boolean,
) => {
    if (data?.status !== 'published' && !(preview && data?.status === 'draft')) return;

    return data.translations?.find((item) => item.languages_code === locale(lng))?.schedule;
};
