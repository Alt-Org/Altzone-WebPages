'use client';
import { ComicGallery } from '@/widgets/ComicGallery';
import { Container } from '@/shared/ui/Container';
import cls from './ComicsGalleriesPage.module.scss';
import HeroImage from '@/shared/ui/HeroImage/HeroImage';
import heroImg from '@/shared/assets/images/comics/comics-hero.png';
import { PageTitle } from '@/shared/ui/PageTitle';

export interface Props {
    title: string;
}

export const comicsSectionId = 'comics-section';

const ComicsGalleriesPage = (props: Props) => {
    const { title } = props;

    return (
        <div
            className={cls.Wrapper}
            id={comicsSectionId}
        >
            <Container className={cls.Container}>
                <PageTitle
                    titleText={title}
                    alternate={true}
                    searchVisible={false}
                />
                <HeroImage src={heroImg} />
                <ComicGallery />
            </Container>
        </div>
    );
};

export default ComicsGalleriesPage;
