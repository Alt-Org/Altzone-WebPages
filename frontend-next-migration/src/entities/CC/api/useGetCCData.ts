import { useGetCCEventsQuery, useGetCCScheduleQuery, useGetCCHeroQuery } from './ccApi';
import { mapCCData } from './mappers';
import { useMemo } from 'react';

export const useGetCCData = (lng: 'en' | 'fi' = 'en') => {
    const {
        data: ccHeroData,
        error: ccHeroError,
        isLoading: ccHeroIsLoading,
    } = useGetCCHeroQuery();
    const {
        data: ccEventsData,
        error: ccEventsError,
        isLoading: ccEventsIsLoading,
    } = useGetCCEventsQuery();
    const {
        data: ccScheduleData,
        error: ccScheduleError,
        isLoading: ccScheduleIsLoading,
    } = useGetCCScheduleQuery();

    const fullCCData = useMemo(
        () => mapCCData(ccHeroData, ccEventsData || [], ccScheduleData, lng),
        [ccHeroData, ccEventsData, ccScheduleData, lng],
    );

    return {
        fullCCData,
        loading: { ccHeroIsLoading, ccEventsIsLoading, ccScheduleIsLoading },
        error: { ccHeroError, ccEventsError, ccScheduleError },
    };
};
