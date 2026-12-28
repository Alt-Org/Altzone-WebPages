import { render, screen } from '@testing-library/react';
import CreativeCrossroads from './CreativeCrossroads';

jest.mock('next/navigation', () => ({ useParams: () => ({ lng: 'fi' }) }));
jest.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
jest.mock('@/shared/const/envHelper', () => ({
    envHelper: { directusHost: 'https://cms.example' },
}));
jest.mock('./ShowCase', () => () => null);
jest.mock('./SocialsSection', () => () => null);
jest.mock('@/shared/ui/AppLink/AppLink', () => ({ AppLink: () => null }));

const mockEvents = jest.fn();
const mockHero = jest.fn();
jest.mock('@/entities/CC/api/ccApi', () => ({
    useGetCCHeroQuery: () => mockHero(),
    useGetCCEventsQuery: () => mockEvents(),
    useGetCCScheduleQuery: () => ({}),
}));

it('shows the hero image and clears loading feedback for an empty event list', () => {
    mockHero.mockReturnValue({ data: { cc_hero_image: 'hero-id' } });
    mockEvents.mockReturnValue({ isLoading: true });
    const { rerender } = render(<CreativeCrossroads />);
    expect(screen.getByAltText('Creative Crossroads')).toHaveAttribute(
        'src',
        'https://cms.example/assets/hero-id',
    );
    expect(screen.getByRole('status')).toHaveTextContent('events-loading');
    mockEvents.mockReturnValue({ data: [] });
    rerender(<CreativeCrossroads />);
    expect(screen.queryByRole('status')).toBeNull();
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.queryByText('upcoming-events')).toBeNull();
    expect(screen.queryByText('previous-events')).toBeNull();
});

it('keeps localized cached events visible when a refresh fails and the hero is missing', () => {
    mockHero.mockReturnValue({ data: { cc_hero_image: null } });
    mockEvents.mockReturnValue({
        error: { status: 503 },
        data: [
            {
                id: 1,
                status: 'published',
                start_date: '2027-01-01',
                end_date: null,
                translations: [
                    { languages_code: 'en-US', event_title: 'Event' },
                    {
                        languages_code: 'fi-FI',
                        event_title: 'Tapahtuma',
                        event_description: 'Porissa',
                    },
                ],
            },
        ],
    });
    render(<CreativeCrossroads />);
    expect(screen.queryByAltText('Creative Crossroads')).toBeNull();
    expect(screen.getByRole('alert')).toHaveTextContent('events-error');
    expect(screen.getByText('Tapahtuma')).toBeInTheDocument();
    expect(screen.getByText('Porissa')).toBeInTheDocument();
});
