'use client';
import { createElement, Fragment } from 'react';
import { useParams } from 'next/navigation';
import parse, { domToReact, type DOMNode, type HTMLReactParserOptions } from 'html-react-parser';
import { useCCSchedule } from '@/entities/CC';
import cls from './CreativeCrossroads.module.scss';

const scheduleTags = new Set([
    'h1',
    'h2',
    'h3',
    'p',
    'strong',
    'b',
    'em',
    'i',
    'u',
    'ul',
    'ol',
    'li',
    'blockquote',
]);

// Keep editor formatting without copying arbitrary HTML attributes or inline styles.
const renderSchedule = (html: string) => {
    let hasText = false;
    const options: HTMLReactParserOptions = {
        replace(node) {
            if (node.type === 'text') {
                if (node.data.replace(/[\s\u200B]/g, '')) hasText = true;
                return;
            }
            if (node.type !== 'tag') return createElement(Fragment);
            if (node.name === 'br') return <br />;

            const children = domToReact(node.children as DOMNode[], options);
            if (node.name === 'a' && /^(https?:\/\/|mailto:)/i.test(node.attribs.href)) {
                return <a href={node.attribs.href}>{children}</a>;
            }
            return createElement(
                scheduleTags.has(node.name) ? node.name : Fragment,
                null,
                children,
            );
        },
    };
    const content = parse(html, options);
    return hasText ? content : null;
};

const EventSchedule = ({ preview = false }: { preview?: boolean }) => {
    const { lng } = useParams<{ lng: string }>();
    const { schedule: entries } = useCCSchedule(lng, preview);
    const content = entries.map(renderSchedule).filter(Boolean);
    if (!content.length) return null;

    return (
        <section className={cls.contentPanel}>
            <div className={cls.schedule}>
                {content.map((entry, index) => (
                    <div key={index}>{entry}</div>
                ))}
            </div>
        </section>
    );
};

export default EventSchedule;
