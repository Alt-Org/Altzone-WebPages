import Image from 'next/image';
import type { ImageProps } from 'next/dist/shared/lib/get-img-props';
import cls from './HeroImage.module.scss';
import { classNames } from '@/shared/lib/classNames/classNames';

type HeroImageProps = Omit<ImageProps, 'alt'> & {
    className?: string;
    alt?: string;
};

/**
 * HeroImage component for displaying a responsive hero image.
 *
 * @param {HeroImageProps} props - Component properties.
 * @param {string | StaticImport} props.src - Image source.
 * @param {string} [props.alt=''] - Alternative text for the image. Defaults to an empty string.
 * @param {string} [props.className] - Additional CSS class name.
 * @param {number | `${number}`} [props.width] - Image width.
 * @param {number | `${number}`} [props.height] - Image height.
 * @returns {React.ReactNode} The rendered HeroImage component.
 */
const HeroImage = ({
    src,
    alt = '',
    className = '',
    width = 1440,
    height = 810,
}: HeroImageProps) => {
    return (
        <Image
            src={src}
            alt={alt}
            width={width}
            height={height}
            className={classNames(cls.heroImage, {}, [className])}
        />
    );
};

export default HeroImage;
