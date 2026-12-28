import { envHelper } from '@/shared/const/envHelper';
import { useGetCCEventsQuery, useGetCCScheduleQuery, useGetCCHeroQuery } from './ccApi';
import { mapCCEvents, mapCCSchedule } from './mappers';
import { useMemo } from 'react';

export const useGetCCData = (lng: string) => {
    const { data: hero, error: heroError, isLoading: heroLoading } = useGetCCHeroQuery();
    const { data: events, error: eventsError, isLoading: eventsLoading } = useGetCCEventsQuery();

    const mappedEvents = useMemo(() => mapCCEvents(events ?? [], lng), [events, lng]);
    return {
        heroImageUrl: hero?.cc_hero_image
            ? `${envHelper.directusHost}/assets/${hero.cc_hero_image}`
            : undefined,
        events: mappedEvents,
        heroError,
        heroLoading,
        eventsError,
        eventsLoading,
    };
};

export const useCCSchedule = (lng: string, preview: boolean) => {
    const {
        currentData,
        error: scheduleError,
        isFetching: scheduleLoading,
    } = useGetCCScheduleQuery(preview, {});
    return {
        schedule: mapCCSchedule(currentData, lng, preview),
        scheduleError,
        scheduleLoading: scheduleLoading && currentData === undefined,
    };
};
