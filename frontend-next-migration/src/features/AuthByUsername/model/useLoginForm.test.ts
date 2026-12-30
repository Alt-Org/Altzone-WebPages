import { renderHook, act } from '@testing-library/react';
import { useForm } from 'react-hook-form';
import { useDispatch } from 'react-redux';
import { toast } from 'react-toastify';
import { useLoginMutation, authUserActions } from '@/entities/Auth';
import { getJwtExpTimeStamp } from '@/shared/lib/getJwtExpTimeStamp';
import { useClientTranslation } from '@/shared/i18n';
import { useLoginForm } from './useLoginForm';
import { profileActions } from '@/entities/Profile';

jest.mock('react-redux', () => ({
    ...jest.requireActual('react-redux'),
    useDispatch: jest.fn(),
}));

jest.mock('react-hook-form', () => ({
    useForm: jest.fn(),
}));

jest.mock('@hookform/resolvers/yup', () => ({
    yupResolver: jest.fn(),
}));

jest.mock('@/entities/Auth', () => ({
    useLoginMutation: jest.fn(),
    authUserActions: {
        setAccessTokenInfo: jest.fn(),
        setProfile: jest.fn(),
        setIsSessionExpired: jest.fn(),
    },
}));

jest.mock('@/shared/lib/getJwtExpTimeStamp', () => ({
    getJwtExpTimeStamp: jest.fn(),
}));

jest.mock('@/shared/i18n', () => ({
    useClientTranslation: jest.fn(),
}));

jest.mock('react-toastify', () => ({
    toast: {
        success: jest.fn(),
        error: jest.fn(),
    },
}));

describe('useLoginForm', () => {
    const mockDispatch = jest.fn();
    const mockOnSuccessLogin = jest.fn();
    const mockT = jest.fn((key) => key);

    beforeEach(() => {
        jest.mocked(useDispatch).mockReturnValue(mockDispatch);
        (useForm as jest.Mock).mockReturnValue({
            register: jest.fn(),
            handleSubmit: jest.fn(),
            formState: { errors: {} },
        });
        (useLoginMutation as jest.Mock).mockReturnValue([
            jest.fn(),
            { data: null, isLoading: false, error: null },
        ]);
        (useClientTranslation as jest.Mock).mockReturnValue({ t: mockT });
        jest.clearAllMocks();
    });

    it('should return register, handleSubmit, onFormSubmit and errors from useForm', () => {
        const { result } = renderHook(() => useLoginForm({ onSuccessLogin: mockOnSuccessLogin }));

        expect(result.current.register).toBeDefined();
        expect(result.current.handleSubmit).toBeDefined();
        expect(result.current.onFormSubmit).toBeDefined();
        expect(result.current.errors).toEqual({});
    });

    it('should call login on form submit', async () => {
        const mockLogin = jest.fn();
        (useLoginMutation as jest.Mock).mockReturnValue([
            mockLogin,
            { data: null, isLoading: false, error: null },
        ]);

        const { result } = renderHook(() => useLoginForm({ onSuccessLogin: mockOnSuccessLogin }));

        const fieldValues = { username: 'testuser', password: 'password' };
        await act(async () => {
            await result.current.onFormSubmit(fieldValues);
        });

        expect(mockLogin).toHaveBeenCalledWith(fieldValues);
    });

    it('should dispatch actions and show success toast on successful login', () => {
        const mockAccessToken =
            'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJleHAiOjE3OTQ0ODYwMDR9.signature';

        const mockProfile = {
            accessToken: mockAccessToken,
            tokenExpires: 1794486004,
            refreshToken: 'mock-refresh-token',
            refreshTokenExpires: 1797077068,
            hasSecurityQuestion: false,
            username: 'testuser',
            Player: null,
            _id: 'testid',
        };

        const mockData = {
            data: {
                Profile: mockProfile,
            },
        };

        (useLoginMutation as jest.Mock).mockReturnValue([
            jest.fn(),
            { data: mockData, isLoading: false, error: undefined, reset: jest.fn() },
        ]);

        renderHook(() => useLoginForm({ onSuccessLogin: mockOnSuccessLogin }));

        expect(mockDispatch).toHaveBeenCalledWith(
            authUserActions.setAccessTokenInfo({
                accessToken: mockProfile.accessToken,
                accessTokenExpiresAt: getJwtExpTimeStamp(mockProfile.accessToken),
            }),
        );

        expect(mockDispatch).toHaveBeenCalledWith(
            profileActions.setProfile({
                username: mockProfile.username,
                Player: mockProfile.Player,
                _id: mockProfile._id,
            }),
        );

        expect(mockDispatch).toHaveBeenCalledWith(authUserActions.setIsSessionExpired(false));

        expect(toast.success).toHaveBeenCalledWith('welcome');
        expect(mockOnSuccessLogin).toHaveBeenCalledTimes(1);
    });

    it('should show error toast if there is an error', () => {
        const mockError = {
            status: 400,
            data: {
                statusCode: 400,
                errors: [
                    {
                        response: 'NOT_STRING',
                        status: 400,
                        message: 'name must be a string',
                        name: '',
                        reason: 'NOT_STRING',
                        field: 'name',
                        value: '1',
                        additional: 'isString',
                        statusCode: 400,
                        objectType: 'APIError',
                    },
                ],
            },
        };
        const mockReset = jest.fn();

        (useLoginMutation as jest.Mock).mockReturnValue([
            jest.fn(),
            {
                data: null,
                isLoading: false,
                error: mockError,
                reset: mockReset,
            },
        ]);

        renderHook(() => useLoginForm({ onSuccessLogin: mockOnSuccessLogin }));

        expect(toast.error).toHaveBeenCalledWith('name must be a string');
        expect(mockReset).toHaveBeenCalled();
    });
    it('should show generic error toast when the error has no message', () => {
        const mockReset = jest.fn();

        (useLoginMutation as jest.Mock).mockReturnValue([
            jest.fn(),
            {
                data: null,
                isLoading: false,
                error: {
                    status: 500,
                    data: {},
                },
                reset: mockReset,
            },
        ]);

        renderHook(() => useLoginForm({ onSuccessLogin: mockOnSuccessLogin }));

        expect(toast.error).toHaveBeenCalledWith('log_in_error');
        expect(mockReset).toHaveBeenCalledTimes(1);
    });
});
