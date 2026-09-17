import "./LoginPage.css";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { translations } from "../../lib/translations";
import { apiUrl } from "../../lib/serviceOrigins";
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

	async function handleSubmit(event) {
		event.preventDefault();

		setIsSubmitting(true);
		setErrorMessage(null);

		try {
			const result = await login({
				email,
				password,
			});

			if (!result.ok) {
				throw new Error(
					result.error ||
					currentTranslations.loginFailed
				);
			}

			navigate("/");

		} catch (error) {
			setErrorMessage(
				currentTranslations.loginFailed
			);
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
