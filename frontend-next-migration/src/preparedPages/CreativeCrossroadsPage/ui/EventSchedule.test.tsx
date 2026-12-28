import { render, screen } from '@testing-library/react';
import type { CCScheduleDirectus } from '@/entities/CC/types/types';
import EventSchedule from './EventSchedule';

jest.mock('next/navigation', () => ({ useParams: () => ({ lng: 'fi' }) }));
const mockSchedule = jest.fn();
jest.mock('@/entities/CC/api/ccApi', () => ({
    useGetCCScheduleQuery: (preview: boolean) => ({ currentData: mockSchedule(preview) }),
}));

const schedule = '<h1>Aikataulu</h1><h2>Tiistai</h2><h3>9:00</h3><p>Alku</p>';

const entry = (
    html: string,
    status: CCScheduleDirectus['status'] = 'published',
): CCScheduleDirectus => ({
    status,
    translations: [{ languages_code: 'fi-FI', schedule: html }],
});

it('shows published entries in both modes, drafts only in preview and never archived entries', () => {
    mockSchedule.mockReturnValue([
        entry(schedule),
        entry('<p>Luonnos</p>', 'draft'),
        entry('<p>Arkisto</p>', 'archived'),
    ]);
    const { rerender } = render(<EventSchedule />);
    expect(screen.getByText('Alku')).toBeInTheDocument();
    expect(screen.queryByText('Luonnos')).toBeNull();
    expect(screen.queryByText('Arkisto')).toBeNull();
    rerender(<EventSchedule preview />);
    expect(mockSchedule).toHaveBeenLastCalledWith(true);
    expect(screen.getByText('Alku')).toBeInTheDocument();
    expect(screen.getByText('Luonnos')).toBeInTheDocument();
    expect(screen.queryByText('Arkisto')).toBeNull();
});

it('keeps separate schedules in order with a spacing boundary only between entries', () => {
    const next = '<p>Tauko</p><h2>Keskiviikko</h2>';
    mockSchedule.mockReturnValue([entry(schedule + next)]);
    const { rerender } = render(<EventSchedule />);
    expect(screen.getByText('Alku').nextElementSibling).toBe(screen.getByText('Tauko'));
    mockSchedule.mockReturnValue([entry(schedule), entry(next)]);
    rerender(<EventSchedule />);
    expect(screen.getByText('Alku').parentElement?.nextElementSibling).toBe(
        screen.getByText('Tauko').parentElement,
    );
});

it('omits the panel for an empty collection or blank editor markup', () => {
    mockSchedule.mockReturnValue([]);
    const { container, rerender } = render(<EventSchedule />);
    expect(container).toBeEmptyDOMElement();
    mockSchedule.mockReturnValue([entry('<p>&nbsp;</p><p><br></p>')]);
    rerender(<EventSchedule />);
    expect(container).toBeEmptyDOMElement();
});

it('preserves heading formatting and drops scripts and images', () => {
    mockSchedule.mockReturnValue([
        entry(schedule + '<script>ignored()</script><img src=x onerror="ignored()">'),
    ]);
    const { container } = render(<EventSchedule />);
    expect(screen.getByRole('heading', { name: 'Tiistai', level: 2 })).toBeInTheDocument();
    expect(container.querySelector('script, img')).toBeNull();
});

it('preserves web and email links while dropping unsafe destinations and editor attributes', () => {
    const schedule =
        '<a href="https://example.org" style="color:red">Site</a>' +
        '<a href="mailto:test@example.org">Email</a><a href="javascript:alert(1)">Details</a>';
    mockSchedule.mockReturnValue([entry(schedule)]);
    render(<EventSchedule />);
    const site = screen.getByRole('link', { name: 'Site' });
    expect(site).toHaveAttribute('href', 'https://example.org');
    expect(site).not.toHaveAttribute('style');
    expect(screen.getByRole('link', { name: 'Email' })).toHaveAttribute(
        'href',
        'mailto:test@example.org',
    );
    expect(screen.getByText('Details')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Details' })).toBeNull();
});
