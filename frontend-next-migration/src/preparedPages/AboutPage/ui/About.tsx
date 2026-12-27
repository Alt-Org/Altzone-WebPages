'use client';
import Image from 'next/image';
import { useState } from 'react';
import cls from './About.module.scss';
import { useGetMembersCountQuery, useGetDemographicsQuery, getBehindYears } from '@/entities/About';
import { DropdownWrapper } from '@/shared/ui/DropdownWrapperV2/ui/DropdownWrapper';
import Timeline from './Timeline';
import chevronDown from '@/shared/assets/icons/chevronDown.svg';
import { useClientTranslation } from '@/shared/i18n';
import { Container } from '@/shared/ui/Container';
import heroImg from '@/shared/assets/images/aboutPage/history-hero.png';

export interface Props {
    title: string;
    storytitle: string;
    project: string;
    locality: string;
    nationality: string;
    behind: string;
    V2019: string;
    V2020: string;
    V2021: string;
    V2022: string;
    V2023: string;
    V2024: string;
    V2025: string;
    V2026: string;
}

const About = (props: Props) => {
    const {
        title,
        storytitle,
        project,
        locality,
        nationality,
        behind,
        V2019,
        V2020,
        V2021,
        V2022,
        V2023,
        V2024,
        V2025,
        V2026,
    } = props;

    const { t } = useClientTranslation('about');

    const designers = t('designer.names', {
        returnObjects: true,
    }) as { name: string; url: string }[];

    const { data: projectCount = 0, isLoading: membersLoading } = useGetMembersCountQuery();

    const {
        data: demographics = { localities: 0, nationalities: 0 },
        isLoading: demographicsLoading,
    } = useGetDemographicsQuery();

    const behindCount = getBehindYears();
    const isLoading = membersLoading || demographicsLoading;

    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

    return (
        <main className={cls.main}>
            <Container className={cls.aboutContent}>
                <h1
                    className={cls.h1}
                    id={cls.History}
                >
                    {storytitle}
                </h1>

                <div className={cls.containerTop}>
                    <Image
                        className={cls.heroImg}
                        src={heroImg}
                        alt=""
                        width={1440}
                        height={810}
                    />
                    <p className={cls.statsTitle}>{title}</p>
                    <div className={cls.headergrid}>
                        <div className={cls.statItem}>
                            <p className={cls.sValues}>{isLoading ? '...' : projectCount}</p>
                            <p className={cls.gridp}>{project}</p>
                        </div>

                        <div className={`${cls.statItem} ${cls.statItemNarrow}`}>
                            <p className={cls.sValues}>
                                {isLoading ? '...' : demographics.localities}
                            </p>
                            <p className={cls.gridp}>{locality}</p>
                        </div>

                        <div className={`${cls.statItem} ${cls.statItemNarrow}`}>
                            <p className={cls.sValues}>
                                {isLoading ? '...' : demographics.nationalities}
                            </p>
                            <p className={cls.gridp}>{nationality}</p>
                        </div>

                        <div className={cls.statItem}>
                            <p className={cls.sValues}>{behindCount}</p>
                            <p className={cls.gridp}>{behind}</p>
                        </div>
                    </div>
                </div>

                <div className={cls.sortContainer}>
                    <DropdownWrapper
                        dynamicTitle={t('timeline.sort')}
                        showArrow
                        autoClose
                        className={cls.timelineSortDropdown}
                        headerClassName={cls.timelineSortHeader}
                        contentClassName={cls.timelineSortContent}
                        contentItemClassName={cls.timelineSortItem}
                        activeItemClassName={cls.timelineSortItemActive}
                        chevronWrapperClassName={cls.timelineSortChevronWrapper}
                        elements={[
                            {
                                elementText: t('timeline.newest'),
                                active: sortOrder === 'desc',
                                onClickCallback: () => setSortOrder('desc'),
                            },
                            {
                                elementText: t('timeline.oldest'),
                                active: sortOrder === 'asc',
                                onClickCallback: () => setSortOrder('asc'),
                            },
                        ]}
                    />
                </div>

                <div className={cls.containerBottom}>
                    <div
                        className={`${cls.storygrid} ${
                            sortOrder === 'desc' ? cls.timelineNewest : cls.timelineOldest
                        }`}
                        id={cls.line}
                    >
                        <Image
                            src={chevronDown}
                            alt=""
                            aria-hidden="true"
                            className={cls.timelineChevron}
                        />

                        <Timeline
                            sortOrder={sortOrder}
                            V2019={V2019}
                            V2020={V2020}
                            V2021={V2021}
                            V2022={V2022}
                            V2023={V2023}
                            V2024={V2024}
                            V2025={V2025}
                            V2026={V2026}
                        />
                    </div>
                </div>

                <div className={cls.designerContainer}>
                    <p className={cls.designerText}>
                        {t('designer.label')}{' '}
                        {designers.map((designer, index) => (
                            <span key={designer.name}>
                                {index > 0 && ', '}
                                <a
                                    href={designer.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    {designer.name}
                                </a>
                            </span>
                        ))}
                    </p>
                </div>
            </Container>
        </main>
    );
};

export default About;
