// map CC page data from Directus to localized data
import {
    CCData,
    CCEvent,
    CCSchedule,
    CCHero,
    CCEventDirectus,
    CCScheduleDirectus,
} from '../types/types';

export const mapCCData = (
    ccHero?: CCHero,
    ccEvents?: CCEventDirectus[],
    ccSchedule?: CCScheduleDirectus,
    lng: 'en' | 'fi' = 'en',
): CCData => {
    const heroImageUrl = ccHero?.cc_hero_image || undefined;

    const events: CCEvent[] | undefined =
        ccEvents?.map((event) => ({
            startDate: event.start_date || '',
            endDate: event.end_date || undefined,
            title:
                event.cc_events_translations?.find(
                    (translation) => translation.languages_code === lng,
                )?.event_title || undefined,
            description:
                event.cc_events_translations?.find(
                    (translation) => translation.languages_code === lng,
                )?.event_description || undefined,
        })) || undefined;

    const schedule: CCSchedule | undefined = {
        schedule:
            ccSchedule?.cc_schedule_translations?.find(
                (translation) => translation.languages_code === lng,
            )?.schedule || undefined,
    };

    return {
        heroImageUrl,
        events,
        schedule,
    };
};
