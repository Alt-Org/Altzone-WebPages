import { ReactNode } from 'react';
import { LayoutDefault } from '@/preparedPages/Layouts';
import { ScrollTop } from '@/features/ScrollTop';

type Props = {
    children: ReactNode;
    params: Promise<{
        lng: string;
    }>;
};

export default function ComicsLayout({ children }: Props) {
    return (
        <>
            <LayoutDefault>{children}</LayoutDefault>
            <ScrollTop />
        </>
    );
}

// TODO: The previous LayoutWithIntro implementation was replaced with the default layout.
// Its purpose and need were unclear, so the default layout was kept to avoid unnecessary customization.
//<LayoutWithIntro
//    // introMinHeight={'800px'}
//    // introHeight={'86vh'}
//    // title={t('page-title')}
//    overlayColor={'rgba(7, 27, 30, 0.5'}
//    // bgImage={introBg.src}
//    // description={t('page-description')}
//    // blurLineClass={cls.blurLine}
//    /* bottomAdditional={
//        <ScrollToSectionButton
//            className={cls.diveButton}
//            scrollToId={comicsSectionId}
//        >
//            <b>{t('page-dive')}</b>
//        </ScrollToSectionButton>*/
//>
//    {children}
//</LayoutWithIntro>
