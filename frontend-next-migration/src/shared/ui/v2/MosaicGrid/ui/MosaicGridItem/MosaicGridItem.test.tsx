import { fireEvent, render, screen } from '@testing-library/react';
import { MosaicGridItem } from './MosaicGridItem';

jest.mock('next/image', () => ({
    __esModule: true,
    default: ({ alt, ...props }: React.ImgHTMLAttributes<HTMLImageElement>) => (
        <img
            {...props}
            alt={alt}
        />
    ),
}));

describe('MosaicGridItem', () => {
    const defaultProps = {
        isMobile: false,
        targetId: 1,
        imageSrc: '/images/team-member.jpg',
        title: 'John Doe',
    };

    let target: HTMLLIElement;
    let scrollIntoView: jest.Mock;

    beforeEach(() => {
        target = document.createElement('li');
        scrollIntoView = jest.fn();

        target.scrollIntoView = scrollIntoView;

        jest.spyOn(document, 'getElementById').mockReturnValue(target);
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    it('renders the member image and title', () => {
        const { container } = render(<MosaicGridItem {...defaultProps} />);

        const image = container.querySelector('img');

        expect(image).toHaveAttribute('src', defaultProps.imageSrc);
        expect(image).toHaveAttribute('alt', '');
        expect(screen.getByRole('button', { name: defaultProps.title })).toBeInTheDocument();
    });

    describe('desktop behavior', () => {
        it('scrolls to the member when the overlay is clicked', () => {
            render(<MosaicGridItem {...defaultProps} />);

            fireEvent.click(screen.getByRole('button'));

            expect(document.getElementById).toHaveBeenCalledWith('member-1');
            expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth' });
            expect(target).toHaveAttribute('data-highlight', 'true');
        });

        it('does not throw when the target member does not exist', () => {
            jest.mocked(document.getElementById).mockReturnValue(null);

            render(<MosaicGridItem {...defaultProps} />);

            fireEvent.click(screen.getByRole('button'));

            expect(scrollIntoView).not.toHaveBeenCalled();
        });

        it('removes the highlight attribute when the animation ends', () => {
            render(<MosaicGridItem {...defaultProps} />);

            fireEvent.click(screen.getByRole('button'));

            expect(target).toHaveAttribute('data-highlight', 'true');

            fireEvent.animationEnd(target);

            expect(target).not.toHaveAttribute('data-highlight');
        });
    });

    describe('mobile behavior', () => {
        const renderMobileComponent = () =>
            render(
                <MosaicGridItem
                    {...defaultProps}
                    isMobile
                />,
            );

        it('opens the overlay on the first click without scrolling', () => {
            renderMobileComponent();

            const button = screen.getByRole('button');

            fireEvent.click(button);

            expect(button).toHaveAttribute('data-open', 'true');
            expect(scrollIntoView).not.toHaveBeenCalled();
        });

        it('scrolls to the member on the second click', () => {
            renderMobileComponent();

            const button = screen.getByRole('button');

            fireEvent.click(button);
            fireEvent.click(button);

            expect(document.getElementById).toHaveBeenCalledWith('member-1');
            expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth' });
            expect(button).toHaveAttribute('data-open', 'false');
            expect(target).toHaveAttribute('data-highlight', 'true');
        });

        it('closes the overlay when the button loses focus', () => {
            renderMobileComponent();

            const button = screen.getByRole('button');

            fireEvent.click(button);

            expect(button).toHaveAttribute('data-open', 'true');

            fireEvent.blur(button);

            expect(button).toHaveAttribute('data-open', 'false');
        });
    });
});
