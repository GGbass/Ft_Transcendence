import "./LoginPage.css";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { translations } from "../../lib/translations";
// import RegisterPageBackground from "../../components/imgs//RegisterPage/Register.jsx";
import LoginPageBackground from "../../components/imgs/LoginBackground/LoginBG.jsx";
import { useContext } from "react";
import { AuthContext } from "../../context/AuthProvider";
import { apiUrl, SITE_USERNAME_STORAGE_KEY } from "../../lib/serviceOrigins";
import RegisterPageBackground from "../../components/imgs//RegisterPage/Register.jsx";

export default function LoginPage({ selectedLanguage }) {
	const currentTranslations = translations[selectedLanguage.code];
	const navigate = useNavigate();
	const { login } = useContext(AuthContext);
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [errorMessage, setErrorMessage] = useState(null);
	const [isSubmitting, setIsSubmitting] = useState(false);

	function handleGithubLogin() {
		window.location.href = "http://localhost:8000/auth/github/redirect";
	}
	async function handleSubmit(event) {
		event.preventDefault();

		console.log("1. FORM SUBMITTED");
		console.log("EMAIL:", email);

		setIsSubmitting(true);
		setErrorMessage(null);

		try {
			console.log("2. CALLING AUTH CONTEXT LOGIN");

			const result = await login({
				email,
				password,
			});

			console.log("5. LOGIN RESULT:", result);

			if (!result.ok) {
				throw new Error(
					result.error || currentTranslations.loginFailed,
				);
			}

			if (result.data?.two_factor_required) {
				navigate("/two-factor");
				return;
			}

			const payload = await response.json().catch(() => ({}));
			const username = payload.username ?? payload.name ?? email.split("@")[0] ?? "Player";
			window.localStorage.setItem(SITE_USERNAME_STORAGE_KEY, username);
			navigate("/");
		} catch (error) {
			console.error("LOGIN PAGE ERROR:", error);

			setErrorMessage(currentTranslations.loginFailed);
		} finally {
			setIsSubmitting(false);
		}
	}

	return (
		// <RegisterPageBackground>
		<LoginPageBackground>
			<section className="LoginContainer">
				<div className="LoginCard">
					<h1 className="LoginTitle">
						{currentTranslations.loginTitle}
					</h1>
					<form className="LoginForm" onSubmit={handleSubmit}>
						<div className="InputGroup">
							<label className="InputLabel" htmlFor="email">
								{currentTranslations.emailLabel}
							</label>
							<input
								id="email"
								type="email"
								className="InputField"
								value={email}
								onChange={(e) => setEmail(e.target.value)}
								required
							/>
						</div>

						<div className="InputGroup">
							<label className="InputLabel" htmlFor="password">
								{currentTranslations.passwordLabel}
							</label>
							<input
								id="password"
								type="password"
								className="InputField"
								value={password}
								onChange={(e) => setPassword(e.target.value)}
								required
							/>
						</div>

						{errorMessage && (
							<p className="ErrorMessage">{errorMessage}</p>
						)}

						<button
							type="submit"
							className="SubmitButton"
							disabled={isSubmitting}
						>
							{currentTranslations.loginButton}
						</button>
					</form>

					<div className="LoginDivider">
						<span>{currentTranslations.loginOrContinue}</span>
					</div>
					<button
						type="button"
						onClick={handleGithubLogin}
						className="
							w-full
							flex
							items-center
							justify-center
							gap-2
							rounded-xl
							border
							border-violet-400
							px-4
							py-3
							font-semibold
							transition
							hover:bg-violet-500/10
						"
					>
						<svg
							viewBox="0 0 24 24"
							className="h-5 w-5"
							fill="currentColor"
							aria-hidden="true"
						>
							<path d="M12 2C6.48 2 2 6.58 2 12.23c0 4.52 2.87 8.35 6.84 9.7.5.1.68-.22.68-.49 0-.24-.01-1.04-.01-1.89-2.78.62-3.37-1.21-3.37-1.21-.45-1.18-1.11-1.49-1.11-1.49-.91-.64.07-.63.07-.63 1 .07 1.53 1.05 1.53 1.05.89 1.56 2.33 1.11 2.9.85.09-.66.35-1.11.63-1.37-2.22-.26-4.55-1.14-4.55-5.08 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.31.1-2.73 0 0 .84-.27 2.75 1.05A9.3 9.3 0 0 1 12 6.84c.85 0 1.7.12 2.5.35 1.9-1.32 2.74-1.05 2.74-1.05.56 1.42.21 2.47.1 2.73.64.72 1.03 1.63 1.03 2.75 0 3.95-2.33 4.81-4.56 5.07.36.32.67.95.67 1.92 0 1.39-.01 2.5-.01 2.84 0 .27.18.59.69.49A10.25 10.25 0 0 0 22 12.23C22 6.58 17.52 2 12 2Z" />
						</svg>

						<span>
							{currentTranslations.githubLoginButton}
						</span>
					</button>
					<p className="SignupLink">
						{currentTranslations.noAccountText}{" "}
						<Link to="/register">
							{currentTranslations.signupLink}
						</Link>
					</p>
				</div>
			</section>
		</LoginPageBackground>
	);
}
