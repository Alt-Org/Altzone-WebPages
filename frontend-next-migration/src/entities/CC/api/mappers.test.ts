import { mapCCEvents, mapCCSchedule } from './mappers';
import type { CCEventDirectus } from '../types/types';

const english = { languages_code: 'en-US', event_title: 'Event', event_description: 'In Pori' };
const finnish = { languages_code: 'fi-FI', event_title: 'Tapahtuma', event_description: null };
const event: CCEventDirectus = {
    id: 1,
    status: 'published',
    start_date: '2027-01-01',
    end_date: null,
    translations: [english, finnish],
};

it('keeps a partial localized event in one language', () => {
    expect(mapCCEvents([event], 'fi')[0]).toMatchObject({ title: 'Tapahtuma', description: null });
});

it('falls back for absent or blank translations and skips date-only events', () => {
    const blank = { ...finnish, event_title: '  ' };
    expect(mapCCEvents([{ ...event, translations: [finnish] }], 'en')[0].title).toBe('Tapahtuma');
    expect(mapCCEvents([{ ...event, translations: [blank, english] }], 'fi')[0].title).toBe(
        'Event',
    );
    expect(mapCCEvents([{ ...event, translations: [blank] }], 'fi')).toEqual([]);
});

it('selects translations independently and skips missing content without changing order', () => {
    const translations = [
        { languages_code: 'fi-FI', schedule: '<p>&nbsp;<br></p>' },
        { languages_code: 'en-US', schedule: '<p>Programme</p>' },
    ];
    const result = mapCCSchedule(
        [
            { status: 'published', translations },
            { status: 'published' },
            {
                status: 'published',
                translations: [
                    { languages_code: 'en-US', schedule: '<p>Opening</p>' },
                    { languages_code: 'fi-FI', schedule: '<p>Alku</p>' },
                ],
            },
        ],
        'fi',
        false,
    );
    expect(result).toEqual(['<p>Programme</p>', '<p>Alku</p>']);
});

it('excludes unpublished and undated events even when Directus returns them', () => {
    expect(
        mapCCEvents(
            [
                { ...event, status: 'draft' },
                { ...event, status: 'archived' },
                { ...event, start_date: null },
            ],
            'en',
        ),
    ).toEqual([]);
});
