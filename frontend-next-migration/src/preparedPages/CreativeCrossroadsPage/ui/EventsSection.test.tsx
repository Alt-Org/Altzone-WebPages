import { render, screen } from '@testing-library/react';
import { useGetCCData } from '@/entities/CC';
import EventsSection from './EventsSection';
import EventSchedule from './EventSchedule';

jest.mock('next/navigation', () => ({ useParams: () => ({ lng: 'fi' }) }));
jest.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));

const mockSchedule = jest.fn();
jest.mock('@/entities/CC/api/ccApi', () => ({
    useGetCCHeroQuery: () => ({ data: { cc_hero_image: 'hero-id' } }),
    useGetCCEventsQuery: () => ({
        data: [
            ['2026-06-13', '2026-11-26', 'published'],
            ['2026-11-27', '2027-01-07', 'published'],
            ['2027-01-07', null, 'published'],
            ['2027-01-08', null, 'draft'],
            ['2027-01-22', null, 'published'],
        ].map(([start_date, end_date, status], id) => ({
            id,
            start_date,
            end_date,
            status,
            translations: [
                { languages_code: 'en-US', event_title: 'Event' },
                { languages_code: 'fi-FI', event_title: 'Tapahtuma', event_description: 'Porissa' },
            ],
        })),
    }),
    useGetCCScheduleQuery: () => ({ currentData: mockSchedule() }),
}));

const Events = () => {
    const { heroImageUrl, events } = useGetCCData('fi');
    return (
        <div data-hero={heroImageUrl}>
            <EventsSection events={events} />
        </div>
    );
};

afterEach(() => jest.useRealTimers());

it('groups published events by Helsinki date, including both endpoints of a range', () => {
    jest.useFakeTimers().setSystemTime(new Date('2027-01-06T22:30:00Z'));
    const { container } = render(<Events />);
    expect(container.firstChild).toHaveAttribute(
        'data-hero',
        expect.stringMatching(/\/assets\/hero-id$/),
    );
    const upcoming = screen.getByText('upcoming-events').nextElementSibling;
    expect(upcoming).toHaveTextContent(
        '27.11.2026-7.1.2027TapahtumaPorissa7.1.2027TapahtumaPorissa22.1.2027',
    );
    expect(screen.getByText('previous-events').nextElementSibling).toHaveTextContent(
        '13.6.-26.11.2026',
    );
    expect(screen.queryByText('8.1.2027')).not.toBeInTheDocument();
});

const schedule = '<h1>Aikataulu</h1><h2>Tiistai</h2><h3>9:00</h3><p>Alku</p>';

it('only renders the localized draft in preview and hides archived schedules there', () => {
    const translations = [{ languages_code: 'fi-FI', schedule }];
    mockSchedule.mockReturnValue({ status: 'draft', translations });
    const { container, rerender } = render(<EventSchedule />);
    expect(container).toBeEmptyDOMElement();
    rerender(<EventSchedule preview />);
    expect(screen.getByText('Aikataulu')).toBeInTheDocument();
    mockSchedule.mockReturnValue({ status: 'archived', translations });
    rerender(<EventSchedule preview />);
    expect(container).toBeEmptyDOMElement();
});

it('renders published formatting and omits the entire panel for empty editor markup', () => {
    const publish = (html: string) =>
        mockSchedule.mockReturnValue({
            status: 'published',
            translations: [{ languages_code: 'fi-FI', schedule: html }],
        });
    publish(schedule + '<script>ignored()</script><img src=x onerror="ignored()">');
    const { container, rerender } = render(<EventSchedule />);
    expect(screen.getAllByRole('heading')).toHaveLength(3);
    expect(screen.getByText('Alku')).toBeInTheDocument();
    expect(container.querySelector('script, img')).toBeNull();
    publish('<p>&nbsp;</p><p><br></p>');
    rerender(<EventSchedule />);
    expect(container).toBeEmptyDOMElement();
});
