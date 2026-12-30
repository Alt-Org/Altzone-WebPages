import { yupResolver } from '@hookform/resolvers/yup';
import { useEffect } from 'react';
import { FieldValues, useForm } from 'react-hook-form';
import { useDispatch } from 'react-redux';
import { toast } from 'react-toastify';
import { authUserActions, IUserLoginDto, useLoginMutation } from '@/entities/Auth';
import { getJwtExpTimeStamp } from '@/shared/lib/getJwtExpTimeStamp';
import { useClientTranslation } from '@/shared/i18n';
import { ValidationLoginSchema } from '../validations';
import { profileActions } from '@/entities/Profile/model/profileSlice/profileSlice';
import { getApiErrorMessage } from '@/shared/api/utils/getApiErrorMessage';

type Props = {
    onSuccessLogin?: () => void;
};

export const useLoginForm = (props: Props) => {
    const { onSuccessLogin } = props;

    const { t } = useClientTranslation('auth');

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm({
        resolver: yupResolver(ValidationLoginSchema),
    });

    const dispatch = useDispatch();

    const [login, { data, isLoading, error, reset }] = useLoginMutation();

    async function onFormSubmit(fieldValues: FieldValues) {
        await login(fieldValues as IUserLoginDto);
    }

    useEffect(() => {
        if (data) {
            const profile = data.data.Profile;
            dispatch(
                authUserActions.setAccessTokenInfo({
                    accessToken: profile.accessToken,
                    accessTokenExpiresAt: getJwtExpTimeStamp(profile.accessToken),
                }),
            );
            dispatch(
                profileActions.setProfile({
                    username: profile.username,
                    Player: profile.Player,
                    _id: profile._id,
                }),
            );

            dispatch(authUserActions.setIsSessionExpired(false));
            toast.success(t('welcome'));
            onSuccessLogin?.();
            return;
        }

        if (error) {
            toast.error(getApiErrorMessage(error) ?? t('log_in_error'));
            reset();
            return;
        }
    }, [data, isLoading, error, dispatch, onSuccessLogin, t]);

    return {
        register,
        handleSubmit,
        onFormSubmit,
        errors,
    };
};
