import { envHelper } from '@/shared/const/envHelper';
import { useGetCCEventsQuery, useGetCCScheduleQuery, useGetCCHeroQuery } from './ccApi';
import { mapCCEvents, mapCCSchedule } from './mappers';

export const useGetCCData = (lng: string) => {
    const { data: hero } = useGetCCHeroQuery();
    const { data: events } = useGetCCEventsQuery();

    return {
        heroImageUrl: hero?.cc_hero_image
            ? `${envHelper.directusHost}/assets/${hero.cc_hero_image}`
            : undefined,
        events: mapCCEvents(events ?? [], lng),
    };
};

export const useCCSchedule = (lng: string, preview: boolean) => {
    const { currentData } = useGetCCScheduleQuery(preview, { refetchOnMountOrArgChange: true });
    return mapCCSchedule(currentData, lng, preview);
};
