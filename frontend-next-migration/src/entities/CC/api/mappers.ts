import type { CCEvent, CCEventDirectus, CCScheduleDirectus } from '../types/types';

const selectTranslation = <T extends { languages_code: string }>(
    translations: T[] | null | undefined,
    lng: string,
    hasContent: (item: T) => boolean,
) => {
    const available = translations?.filter(hasContent);
    if (!available?.length) return;

    const preferred = lng === 'fi' ? 'fi-FI' : 'en-US';
    const fallback = preferred === 'fi-FI' ? 'en-US' : 'fi-FI';
    return (
        available.find((item) => item.languages_code === preferred) ??
        available.find((item) => item.languages_code === fallback) ??
        available[0]
    );
};

export const mapCCEvents = (events: CCEventDirectus[], lng: string): CCEvent[] =>
    events.flatMap(({ id, status, start_date, end_date, translations }) => {
        if (status !== 'published' || !start_date) return [];

        const translation = selectTranslation(translations, lng, (item) =>
            Boolean(item.event_title?.trim() || item.event_description?.trim()),
        );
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
    data: CCScheduleDirectus[] | undefined,
    lng: string,
    preview: boolean,
) => {
    return (
        data
            ?.filter(({ status }) => status === 'published' || (preview && status === 'draft'))
            .map(
                ({ translations }) =>
                    selectTranslation(translations, lng, (item) =>
                        Boolean(item.schedule?.replace(/<[^>]*>|&nbsp;|[\s\u200B]/gi, '')),
                    )?.schedule,
            )
            .filter((html): html is string => Boolean(html)) ?? []
    );
};
