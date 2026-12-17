import { directusApi } from '@/shared/api';
import { envHelper } from '@/shared/const/envHelper';
import { createDirectus, rest, readItems, readSingleton } from '@directus/sdk';
import { CCHero, CCScheduleDirectus, CCDirectusSchema, CCEventDirectus } from '../types/types';
import { FetchBaseQueryError } from '@reduxjs/toolkit/query/react';

const directusBaseUrl = envHelper.directusHost || '';
const client = createDirectus<CCDirectusSchema>(directusBaseUrl).with(rest());

const errorHandler = (error: unknown): FetchBaseQueryError => {
    const status =
        typeof error === 'object' &&
        error !== null &&
        'status' in error &&
        typeof error.status === 'number'
            ? error.status
            : 500;
    const message = error instanceof Error ? error.message : 'Data fetch failed';
    return {
        status,
        data: { message: message },
    };
};

const ccApi = directusApi.injectEndpoints({
    endpoints: (builder) => ({
        getCCHero: builder.query({
            queryFn: async (
                _arg: void,
            ): Promise<{ data: CCHero } | { error: FetchBaseQueryError }> => {
                try {
                    const ccHero = await client.request(
                        readSingleton('cc_hero', { fields: ['*'] }),
                    );
                    return { data: ccHero };
                } catch (error: unknown) {
                    return { error: errorHandler(error) };
                }
            },
        }),
        getCCEvents: builder.query<CCEventDirectus[], void>({
            queryFn: async (): Promise<
                { data: CCEventDirectus[] } | { error: FetchBaseQueryError }
            > => {
                try {
                    const ccEvents = await client.request(
                        readItems('cc_events', { fields: ['*'] }),
                    );
                    return { data: ccEvents };
                } catch (error) {
                    return { error: errorHandler(error) };
                }
            },
        }),
        getCCSchedule: builder.query<CCScheduleDirectus, void>({
            queryFn: async (): Promise<
                { data: CCScheduleDirectus } | { error: FetchBaseQueryError }
            > => {
                try {
                    const ccSchedule = await client.request(
                        readSingleton('cc_schedule', { fields: ['*'] }),
                    );
                    return { data: ccSchedule };
                } catch (error) {
                    return { error: errorHandler(error) };
                }
            },
        }),
    }),
});

export const { useGetCCHeroQuery, useGetCCEventsQuery, useGetCCScheduleQuery } = ccApi;

export default ccApi;
