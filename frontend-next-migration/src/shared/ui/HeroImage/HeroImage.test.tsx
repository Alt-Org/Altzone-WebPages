import { render, screen } from '@testing-library/react';
import HeroImage from './HeroImage';

jest.mock('next/image', () => ({
    __esModule: true,
    default: ({ alt, ...props }: React.ComponentProps<'img'>) => (
        <img
            {...props}
            alt={alt}
        />
    ),
}));

describe('HeroImage', () => {
    const defaultProps = {
        src: '/hero.png',
    };

    it('renders the image with the provided source and alt text', () => {
        render(
            <HeroImage
                {...defaultProps}
                alt="Hero image"
            />,
        );

        expect(screen.getByRole('img', { name: 'Hero image' })).toHaveAttribute('src', '/hero.png');
    });

    it('uses an empty alt attribute by default', () => {
        render(<HeroImage {...defaultProps} />);

        expect(screen.getByRole('presentation')).toHaveAttribute('alt', '');
    });

    it('uses default dimensions when none are provided', () => {
        render(<HeroImage {...defaultProps} />);

        const image = screen.getByRole('presentation');

        expect(image).toHaveAttribute('width', '1440');
        expect(image).toHaveAttribute('height', '810');
    });

    it('accepts custom dimensions', () => {
        render(
            <HeroImage
                {...defaultProps}
                width={1920}
                height={1080}
            />,
        );

        const image = screen.getByRole('presentation');

        expect(image).toHaveAttribute('width', '1920');
        expect(image).toHaveAttribute('height', '1080');
    });

    it('applies custom class names alongside the default class', () => {
        render(
            <HeroImage
                {...defaultProps}
                className="customClass"
            />,
        );

        const image = screen.getByRole('presentation');

        expect(image).toHaveClass('customClass');
        expect(image).toHaveClass('heroImage');
    });
});
