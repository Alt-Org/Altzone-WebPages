/** @jest-environment node */
import { configureStore } from '@reduxjs/toolkit';
import { ccApi } from './ccApi';

jest.mock('@/shared/const/envHelper', () => ({
    envHelper: { directusHost: 'https://cms.example' },
}));

const store = configureStore({
    reducer: { [ccApi.reducerPath]: ccApi.reducer },
    middleware: (defaults) => defaults().concat(ccApi.middleware),
});

afterEach(() => {
    store.dispatch(ccApi.util.resetApiState());
    jest.restoreAllMocks();
});

const respond = (data: unknown) =>
    jest.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json({ data }));

it('requests the hero asset and unwraps the Directus singleton', async () => {
    const hero = { cc_hero_image: 'hero-id' };
    const fetch = respond(hero);
    await expect(store.dispatch(ccApi.endpoints.getCCHero.initiate()).unwrap()).resolves.toEqual(
        hero,
    );
    expect(fetch.mock.calls[0][0]).toMatchObject({
        url: 'https://cms.example/items/cc_hero?fields=cc_hero_image',
    });
});

it('requests the complete published history in the order used for event grouping', async () => {
    const events = [{ id: 1, start_date: '2027-01-01', status: 'published', translations: [] }];
    const fetch = respond(events);
    await expect(store.dispatch(ccApi.endpoints.getCCEvents.initiate()).unwrap()).resolves.toEqual(
        events,
    );
    const url = new URL((fetch.mock.calls[0][0] as Request).url);
    expect(url.pathname).toBe('/items/cc_events');
    expect(url.searchParams.get('filter[status][_eq]')).toBe('published');
    expect(url.searchParams.get('sort')).toBe('start_date');
    expect(url.searchParams.get('limit')).toBe('-1');
});

it('keeps preview schedules out of the public cache and request filter', async () => {
    const published = [{ status: 'published' }];
    const preview = [...published, { status: 'draft' }];
    const fetch = respond(published).mockResolvedValueOnce(Response.json({ data: preview }));
    const { getCCSchedule } = ccApi.endpoints;
    await expect(store.dispatch(getCCSchedule.initiate(true)).unwrap()).resolves.toEqual(preview);
    await expect(store.dispatch(getCCSchedule.initiate(false)).unwrap()).resolves.toEqual(
        published,
    );
    const urls = fetch.mock.calls.map(([request]) => new URL((request as Request).url));
    for (const url of urls) {
        expect(url.searchParams.get('sort')).toBe('start_date,id');
        expect(url.searchParams.get('limit')).toBe('-1');
    }
    expect(urls.map((url) => url.pathname)).toEqual(['/items/cc_schedule', '/items/cc_schedule']);
    expect(urls.map((url) => url.searchParams.get('filter[status][_in]'))).toEqual([
        'published,draft',
        'published',
    ]);
});

it('exposes a failed event request as an error instead of an empty list', async () => {
    jest.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json({}, { status: 503 }));
    await expect(
        store.dispatch(ccApi.endpoints.getCCEvents.initiate()).unwrap(),
    ).rejects.toMatchObject({ status: 503 });
});
