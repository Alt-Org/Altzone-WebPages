import { directusApi } from '@/shared/api/directusApi';
import type { CCHero, CCScheduleDirectus, CCEventDirectus } from '../types/types';

export const ccApi = directusApi.injectEndpoints({
    endpoints: (builder) => ({
        getCCHero: builder.query<CCHero, void>({
            query: () => '/items/cc_hero?fields=cc_hero_image',
            transformResponse: ({ data }: { data: CCHero }) => data,
        }),
        getCCEvents: builder.query<CCEventDirectus[], void>({
            query: () => ({
                url: '/items/cc_events',
                params: {
                    fields: 'id,status,start_date,end_date,translations.languages_code,translations.event_title,translations.event_description',
                    'filter[status][_eq]': 'published',
                    sort: 'start_date',
                    limit: -1,
                },
            }),
            transformResponse: ({ data }: { data: CCEventDirectus[] }) => data,
        }),
        getCCSchedule: builder.query<CCScheduleDirectus[], boolean>({
            query: (preview) => ({
                url: '/items/cc_schedule',
                params: {
                    fields: 'status,translations.languages_code,translations.schedule',
                    'filter[status][_in]': preview ? 'published,draft' : 'published',
                    sort: 'start_date,id',
                    limit: -1,
                },
            }),
            transformResponse: ({ data }: { data: CCScheduleDirectus[] }) => data,
        }),
    }),
});

export const { useGetCCHeroQuery, useGetCCEventsQuery, useGetCCScheduleQuery } = ccApi;
