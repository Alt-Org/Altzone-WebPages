import type { StaticImport } from 'next/dist/shared/lib/get-img-props';
import Image from 'next/image';
import { useState } from 'react';
import type { JSX } from 'react';
import cls from './MosaicGridItem.module.scss';

/**
 * Properties for the MosaicGridItem component.
 *
 * @interface MosaicGridItemProps
 *
 * @property {boolean} isMobile - Determines whether the component uses mobile interaction behavior.
 * @property {number} targetId - ID of the corresponding team member section.
 * @property {string | StaticImport} imageSrc - Source of the team member's image.
 * @property {string} title - Name of the team member displayed in the overlay.
 */
export interface MosaicGridItemProps {
    isMobile: boolean;
    targetId: number;
    imageSrc: string | StaticImport;
    title: string;
}

/**
 * Displays a team member's image with an interactive overlay that navigates
 * to the corresponding team member section.
 *
 * @param {MosaicGridItemProps} props - Properties used to configure the component.
 * @returns {JSX.Element} The rendered team member grid item.
 *
 * @example
 * ```tsx
 * <MosaicGridItem
 *     isMobile={false}
 *     targetId={1}
 *     imageSrc="/images/team-member.jpg"
 *     title="John Doe"
 * />
 * ```
 */
export const MosaicGridItem = ({
    isMobile,
    targetId,
    imageSrc,
    title,
}: MosaicGridItemProps): JSX.Element => {
    const [isOverlayOpen, setIsOverlayOpen] = useState(false);

    /**
     * Scrolls to the corresponding team member section, triggers its highlight animation,
     * and closes the overlay.
     *
     * @returns {void}
     */
    const scrollToMember = (): void => {
        const target = document.getElementById(`member-${targetId}`);

        if (target) {
            target.scrollIntoView({ behavior: 'smooth' });

            target.removeAttribute('data-highlight');
            void target.offsetWidth;

            target.setAttribute('data-highlight', 'true');

            target.addEventListener(
                'animationend',
                () => target.removeAttribute('data-highlight'),
                { once: true },
            );
        }

        setIsOverlayOpen(false);
    };

    /**
     * Opens the overlay on mobile or navigates to the team member section.
     *
     * @returns {void}
     */
    const handleClick = (): void => {
        if (isMobile && !isOverlayOpen) {
            setIsOverlayOpen(true);
            return;
        }

        scrollToMember();
    };

    /**
     * Closes the overlay when the button loses focus.
     *
     * @returns {void}
     */
    const handleBlur = (): void => {
        setIsOverlayOpen(false);
    };

    return (
        <div className={cls.MosaicGridItemContainer}>
            <Image
                src={imageSrc}
                alt=""
                className={cls.MosaicGridImage}
                width={252}
                height={252}
            />

            <button
                type="button"
                className={cls.MosaicGridItemOverlay}
                data-open={isOverlayOpen}
                onClick={handleClick}
                onBlur={handleBlur}
            >
                {title}
            </button>
        </div>
    );
};
