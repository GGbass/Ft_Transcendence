import "./LoginPage.css";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { translations } from "../../lib/translations";
// import RegisterPageBackground from "../../components/imgs//RegisterPage/Register.jsx";
import LoginPageBackground from "../../components/imgs/LoginBackground/LoginBG.jsx";
import { useContext } from "react";
import { AuthContext } from "../../context/AuthProvider";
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
						className="GithubButton"
						onClick={handleGithubLogin}
					>
						{currentTranslations.githubLoginButton}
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
