type ApiError = {
    message: string;
};

type ApiErrorResponse = {
    errors: ApiError[];
};

type ApiErrorWrapper = {
    data: ApiErrorResponse;
};

function isObject(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
}

function isApiError(value: unknown): value is ApiError {
    return isObject(value) && typeof value.message === 'string';
}

function isApiErrorWrapper(error: unknown): error is ApiErrorWrapper {
    if (!isObject(error) || !isObject(error.data)) {
        return false;
    }

    const { errors } = error.data;

    return Array.isArray(errors) && isApiError(errors[0]);
}

export function getApiErrorMessage(error: unknown): string | undefined {
    return isApiErrorWrapper(error) ? error.data.errors[0].message : undefined;
}
