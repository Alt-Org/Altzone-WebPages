import { Fragment, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { CCEvent } from '@/entities/CC';
import cls from './CreativeCrossroads.module.scss';

// Directus stores calendar dates as YYYY-MM-DD. Compare them in the venue's time zone.
const helsinkiDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Helsinki' });

const formatDate = (date: string, includeYear = true) => {
    const [year, month, day] = date.split('-');
    return `${Number(day)}.${Number(month)}.${includeYear ? year : ''}`;
};

const formatEventDate = ({ startDate, endDate }: CCEvent) => {
    if (!endDate || startDate === endDate) return formatDate(startDate);

    const showStartYear = startDate.slice(0, 4) !== endDate.slice(0, 4);
    return `${formatDate(startDate, showStartYear)}-${formatDate(endDate)}`;
};

const EventList = ({ title, events }: { title: string; events: CCEvent[] }) => {
    if (!events.length) return null;

    return (
        <>
            <h2 className={cls.panelTitle}>{title}</h2>
            <div className={cls.events}>
                {events.map((event) => (
                    <Fragment key={event.id}>
                        <div className={cls.eventDate}>{formatEventDate(event)}</div>
                        <div className={cls.eventDescription}>
                            <div className={cls.eventTitle}>{event.title}</div>
                            <div className={cls.eventDetails}>{event.description}</div>
                        </div>
                    </Fragment>
                ))}
            </div>
        </>
    );
};

const EventsSection = ({ events, children }: { events: CCEvent[]; children?: ReactNode }) => {
    const { t } = useTranslation('creative-crossroads');
    const today = helsinkiDate.format(new Date());
    const upcoming: CCEvent[] = [];
    const past: CCEvent[] = [];
    for (const event of events) {
        if (event.startDate >= today || (event.endDate && event.endDate >= today)) {
            upcoming.push(event);
        } else {
            past.push(event);
        }
    }
    // Directus returns events in ascending start-date order, reverse it for past events.
    past.reverse();

    return (
        <div className={cls.contentPanel}>
            <h2 className={cls.panelTitle}>{t('events-title')}</h2>
            <div className={cls.eventsPanel}>
                <p>{t('events-description')}</p>
                <p>{t('events-description2')}</p>
            </div>
            {children}
            <EventList
                title={t('upcoming-events')}
                events={upcoming}
            />
            <EventList
                title={t('previous-events')}
                events={past}
            />
        </div>
    );
};

export default EventsSection;
