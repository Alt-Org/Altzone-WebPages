import { Container } from '@/shared/ui/Container';
import cls from './PageTitle.module.scss';
import { usePathname } from 'next/navigation';
import { PageTitles } from '@/shared/ui/PageTitle/enum/PageTitle.enum';
import { useClientTranslation } from '@/shared/i18n';
import Link from 'next/link';
import { classNames } from '@/shared/lib/classNames/classNames';

interface PageTitleProps {
    titleText: string;
    searchVisible?: boolean;
    dynamicTitle?: string;
    alternate?: boolean;
    href?: string;
    className?: string;
}

/**
 * PageTitle component for displaying a page heading with optional search functionality.
 *
 * The title can be either static or dynamically determined based on the current route.
 * When `dynamicTitle` is provided, it is used to identify the translation namespace
 * and retrieve the appropriate page title using the current route and `PageTitles`.
 * If no matching dynamic title is found, `titleText` is used as a fallback.
 *
 * @param {PageTitleProps} props - The component properties.
 * @param {string} props.titleText - The static title to display and the fallback for dynamic titles.
 * @param {boolean} [props.searchVisible=false] - Whether to display the search bar.
 * @param {string} [props.dynamicTitle] - The translation namespace used to determine the dynamic page title.
 * @param {boolean} [props.alternate=false] - Whether to use the alternate styling, intended for layouts such as `LayoutWithSidebars`.
 * @param {string} [props.href] - Optional link destination associated with the page title.
 * @param {string} [props.className] - Optional CSS class name for additional styling.
 * @returns {React.ReactNode} The rendered PageTitle component.
 *
 * @example
 * // Dynamic title using the specified translation namespace.
 * <PageTitle
 *     titleText={t('adminTestTitle')}
 *     dynamicTitle="admin"
 * />
 *
 * @example
 * // Static title using the provided titleText.
 * <PageTitle
 *     titleText={t('adminTestTitle')}
 * />
 */

const PageTitle = ({
    titleText,
    searchVisible = false,
    dynamicTitle = '',
    alternate = false,
    href = '',
    className = '',
}: PageTitleProps) => {
    const { t } = useClientTranslation(dynamicTitle);

    const pathname = usePathname(); // Get current route, same logic as in NavMenuWithDropdowns.
    const pathSegments = pathname.split('/').filter(Boolean);
    const newPath = `/${pathSegments.slice(1, 4).join('/')}`;
    const PageTitleEnum = PageTitles[newPath as keyof typeof PageTitles] || titleText;

    const title = dynamicTitle ? PageTitleEnum : titleText;

    return alternate ? (
        <Container className={classNames(cls.PageTitleContainer, {}, [className])}>
            <Link href={href}>
                <div className={cls.PageTitleAlt}>
                    <h1>{dynamicTitle ? t(title) : titleText}</h1>
                </div>
            </Link>
            {searchVisible && (
                <div className={cls.SearchContainer}>
                    {/* placeholder for search */}
                    <p>Search</p>
                </div>
            )}
        </Container>
    ) : (
        <Container className={classNames(cls.PageTitleContainer, {}, [className])}>
            <div className={cls.PageTitleLeft} />
            <Link href={href}>
                <div className={cls.PageTitle}>
                    <h1>{dynamicTitle ? t(title) : titleText}</h1>
                </div>
            </Link>
            {searchVisible && (
                <div className={cls.SearchContainer}>
                    {/* placeholder for search */}
                    <p>Search</p>
                </div>
            )}
        </Container>
    );
};
export default PageTitle;
