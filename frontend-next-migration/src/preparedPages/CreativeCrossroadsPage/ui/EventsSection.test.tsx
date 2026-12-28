import { render, screen, within } from '@testing-library/react';
import EventsSection from './EventsSection';

jest.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));

afterEach(() => jest.useRealTimers());

it('groups by Helsinki date, keeping ongoing events upcoming and showing recent history first', () => {
    jest.useFakeTimers().setSystemTime(new Date('2027-01-06T22:30:00Z'));
    const ranges: [string, string | null][] = [
        ['2026-05-01', null],
        ['2026-06-13', '2026-11-26'],
        ['2026-11-27', '2027-01-07'],
        ['2027-01-07', '2027-01-07'],
        ['2027-01-22', null],
    ];
    const events = ranges.map(([startDate, endDate], id) => ({
        id,
        startDate,
        endDate,
        title: 'Event',
        description: null,
    }));
    render(<EventsSection events={events} />);
    const dates = (heading: string) => {
        const list = screen.getByRole('heading', { name: heading })
            .nextElementSibling as HTMLElement;
        return within(list)
            .getAllByText(/^\d+\./)
            .map((node) => node.textContent);
    };
    expect(dates('upcoming-events')).toEqual(['27.11.2026-7.1.2027', '7.1.2027', '22.1.2027']);
    expect(dates('previous-events')).toEqual(['13.6.-26.11.2026', '1.5.2026']);
});
