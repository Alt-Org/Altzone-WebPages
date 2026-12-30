import { IPlayer } from '@/entities/User';
import { IProfile } from '@/entities/Profile';
import type { AccessTokenInfo } from '@/shared/types/auth';

export type IPlayerRegisterPartDto = Pick<
    IPlayer,
    'name' | 'backpackCapacity' | 'uniqueIdentifier' | 'above13' | 'parentalAuth'
>;

export type IUserRegisterDto = Pick<IProfile<IPlayer>, 'username'> & {
    password: string;
    repeatPassword: string;
    Player: IPlayerRegisterPartDto;
};

export type IUserLoginDto = Pick<IProfile<IPlayer>, 'username'> & { password: string };

export type IRefreshAuthDto = {
    refreshToken: string;
};

export type ILoginResponse = {
    data: {
        Profile: AuthProfile;
    };
};

export type AccessTokenInfoResponse = {
    accessToken: string;
    tokenExpires: number;
    refreshToken: string;
    refreshTokenExpires: number;
};

export type AuthProfile = IProfile<IPlayer> &
    AccessTokenInfoResponse & {
        hasSecurityQuestion: boolean;
    };

export type IRefreshAuthResponse = {
    data: {
        Profile: AccessTokenInfoResponse;
    };
};

export type { AccessTokenInfo } from '@/shared/types/auth';

export type AuthUserSchema = {
    accessTokenInfo?: AccessTokenInfo;
    isSessionExpired: boolean;
};
