import { render, screen } from '@testing-library/react';
import EventSchedule from './EventSchedule';

jest.mock('next/navigation', () => ({ useParams: () => ({ lng: 'fi' }) }));
const mockSchedule = jest.fn();
jest.mock('@/entities/CC/api/ccApi', () => ({
    useGetCCScheduleQuery: (preview: boolean) => ({ currentData: mockSchedule(preview) }),
}));

const schedule = '<h1>Aikataulu</h1><h2>Tiistai</h2><h3>9:00</h3><p>Alku</p>';

it('only renders the localized draft in preview', () => {
    const translations = [{ languages_code: 'fi-FI', schedule }];
    mockSchedule.mockReturnValue({ status: 'draft', translations });
    const { container, rerender } = render(<EventSchedule />);
    expect(container).toBeEmptyDOMElement();
    rerender(<EventSchedule preview />);
    expect(mockSchedule).toHaveBeenLastCalledWith(true);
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
    expect(screen.getByRole('heading', { name: 'Tiistai', level: 2 })).toBeInTheDocument();
    expect(screen.getByText('Alku')).toBeInTheDocument();
    expect(container.querySelector('script, img')).toBeNull();
    publish('<p>&nbsp;</p><p><br></p>');
    rerender(<EventSchedule />);
    expect(container).toBeEmptyDOMElement();
});

it('preserves web and email links while dropping unsafe destinations and editor attributes', () => {
    const schedule =
        '<a href="https://example.org" style="color:red">Site</a>' +
        '<a href="mailto:test@example.org">Email</a><a href="javascript:alert(1)">Details</a>';
    mockSchedule.mockReturnValue({
        status: 'published',
        translations: [{ languages_code: 'fi-FI', schedule }],
    });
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
