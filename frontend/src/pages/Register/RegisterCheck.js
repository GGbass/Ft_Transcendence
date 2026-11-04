export const USERNAME_MAX_LENGTH = 12;
export const USERNAME_MIN_LENGTH = 3;
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 48;
export const EMAIL_MAX_LENGTH = 48;

const USERNAME_ALLOWED = /^[A-Za-z0-9_-]+$/;
const PASSWORD_ALLOWED = /^[A-Za-z0-9@,.\-?¿=]+$/;
const PASSWORD_SPECIAL = /[@,.\-?¿=]/;
const EMAIL_FORMAT = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Each check returns an error message, or true when the value is valid.
// This is the shape react-hook-form expects from a `validate` function.

export function checkUsername(value, t)
{
	if (value.length < USERNAME_MIN_LENGTH)
		return t.errorUsernameMinLength;
	if (value.length > USERNAME_MAX_LENGTH)
		return t.errorUsernameMaxLength;
	if (!USERNAME_ALLOWED.test(value))
		return t.errorUsernameChars;
	return true;
}

export function checkEmail(value, t)
{
	if (value.length > EMAIL_MAX_LENGTH)
		return t.errorEmailMaxLength;
	if (!EMAIL_FORMAT.test(value))
		return t.errorEmailInvalid;
	return true;
}

export function checkPasswordLength(value, t)
{
	if (value.length < PASSWORD_MIN_LENGTH)
		return t.errorPasswordMinLength;
	if (value.length > PASSWORD_MAX_LENGTH)
		return t.errorPasswordMaxLength;
	return true;
}

export function checkPasswordChars(value, t)
{
	if (/\s/.test(value))
		return t.errorPasswordSpaces;
	if (!PASSWORD_ALLOWED.test(value))
		return t.errorPasswordChars;
	return true;
}

export function checkPasswordStrength(value, t)
{
	if (!/[a-z]/.test(value) || !/[A-Z]/.test(value))
		return t.errorPasswordCase;
	if (!/[0-9]/.test(value))
		return t.errorPasswordDigit;
	if (!PASSWORD_SPECIAL.test(value))
		return t.errorPasswordSpecial;
	return true;
}

export function checkPassword(value, t)
{
	const checks = [
		checkPasswordLength,
		checkPasswordChars,
		checkPasswordStrength,
	];

	for (const check of checks)
	{
		const result = check(value, t);
		if (result !== true)
			return result;
	}
	return true;
}

export function checkPasswordMatch(value, password, t)
{
	return value === password || t.errorPasswordMismatch;
}
