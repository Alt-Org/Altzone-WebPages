import { render, screen } from '@testing-library/react';
import { useGetMembersQuery } from '@/entities/Member/api/membersApi';
import type { Member } from '@/entities/Member/model/types/types';
import { TeamHeaderWithMosaic } from './TeamHeaderWithMosaic';

jest.mock('@/entities/Member/api/membersApi', () => ({ useGetMembersQuery: jest.fn() }));
jest.mock('@/shared/i18n', () => ({
    useClientTranslation: () => ({ t: (key: string) => key }),
}));
jest.mock('@/shared/lib/hooks/useSizes', () => ({
    __esModule: true,
    default: () => ({ isMobileSize: false, isTabletSize: false }),
}));
jest.mock('../../PageTitle', () => ({ PageTitle: () => null }));
jest.mock('../../SkeletonLoader', () => ({ SkeletonLoaderWithHeader: () => null }));

const members: Member[] = Array.from({ length: 15 }, (_, id) => ({
    id,
    name: `Member ${id}`,
    portrait: { id: `portrait-${id}`, title: `Member ${id}` },
}));

describe('TeamHeaderWithMosaic', () => {
    beforeEach(() => {
        jest.mocked(useGetMembersQuery).mockReturnValue({
            data: members,
            isLoading: false,
            isError: false,
            refetch: jest.fn(),
        } as ReturnType<typeof useGetMembersQuery>);
    });

    afterEach(() => jest.restoreAllMocks());

    it('keeps the same portraits mounted during unrelated header updates', () => {
        const random = jest.spyOn(Math, 'random').mockReturnValue(0);
        const { rerender } = render(<TeamHeaderWithMosaic />);
        const items = screen.getAllByRole('button');
        const images = document.querySelectorAll('img');

        expect(items).toHaveLength(21);
        expect(images).toHaveLength(21);

        random.mockReturnValue(0.999);
        rerender(<TeamHeaderWithMosaic className="updated-header" />);

        const updatedItems = screen.getAllByRole('button');
        const updatedImages = document.querySelectorAll('img');

        expect(updatedItems).toHaveLength(21);
        expect(updatedImages).toHaveLength(21);

        updatedItems.forEach((item, index) => {
            expect(item).toBe(items[index]);
        });

        updatedImages.forEach((image, index) => {
            expect(image).toBe(images[index]);
        });
    });

    it('updates the mosaic when the member data changes', () => {
        const { rerender } = render(<TeamHeaderWithMosaic />);
        const newMember = {
            id: 100,
            name: 'New member',
            portrait: { id: 'new-portrait', title: 'New member' },
        };
        jest.mocked(useGetMembersQuery).mockReturnValue({
            data: [newMember],
            isLoading: false,
            isError: false,
            refetch: jest.fn(),
        } as ReturnType<typeof useGetMembersQuery>);

        rerender(<TeamHeaderWithMosaic />);

        const items = screen.getAllByRole('button');
        const images = document.querySelectorAll('img');

        expect(items).toHaveLength(14);
        expect(images).toHaveLength(14);

        items.forEach((item) => {
            expect(item).toHaveTextContent('New member');
        });

        images.forEach((image) => {
            expect(image).toHaveAttribute('alt', '');
            expect(image.getAttribute('src')).toContain('/assets/new-portrait');
        });
    });
});
