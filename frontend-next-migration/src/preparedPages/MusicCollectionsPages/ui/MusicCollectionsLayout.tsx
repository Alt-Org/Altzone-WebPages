'use client';
import { ReactNode } from 'react';
import { LayoutWithSidebars } from '@/preparedPages/Layouts';

// TODO: Re-enable the music collection dropdown and related imports once the
// Directus permissions issue is resolved. The current implementation fails to
// fetch categories and displays a misleading error message in production.

// import useSizes from '@/shared/lib/hooks/useSizes';
// import cls from '@/preparedPages/MusicCollectionsPages/ui/MusicCollectionsPage.module.scss';
// import MusicCollectionNavMenuAsDropdown from '@/features/NavigateMusicCollection/ui/MusicCollectionNavMenuAsDropdown';

const MusicCollectionsLayout = ({ children }: { children: ReactNode }) => {
    // const { isMobileSize, isTabletSize } = useSizes();
    return (
        <LayoutWithSidebars
            leftTopSidebar={{
                // component: <MusicCollectionNavMenuAsDropdown className={cls.NavMenu} />,
                component: null,
                hideOnMobile: true,
                hideOnDesktop: true,
            }}
        >
            {/* {(isTabletSize || isMobileSize) && <MusicCollectionNavMenuAsDropdown />} */}
            {children}
        </LayoutWithSidebars>
    );
};

export default MusicCollectionsLayout;
