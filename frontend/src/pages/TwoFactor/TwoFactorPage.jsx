import { useState, useContext } from "react";
import { AuthContext } from "../../context/AuthProvider";
import { useNavigate } from "react-router-dom";
import { apiUrl } from "../../lib/serviceOrigins";
import "./TwoFactorPage.css";

function getCookie(name) {
	const cookies = document.cookie.split("; ");

	const cookie = cookies.find((row) =>
		row.startsWith(`${name}=`)
	);

	if (!cookie) {
		return null;
	}

	return decodeURIComponent(
		cookie.substring(name.length + 1)
	);
}

export default function TwoFactorPage() {
	const [code, setCode] = useState("");
	const [error, setError] = useState("");
	const [isSubmitting, setIsSubmitting] = useState(false);

	const navigate = useNavigate();
	const { refreshUser } = useContext(AuthContext);

	async function handleSubmit(event) {
		event.preventDefault();

		setError("");
		setIsSubmitting(true);

		try {
			const xsrfToken = getCookie("XSRF-TOKEN");

			const response = await fetch(
				apiUrl("/api/2fa/challenge"),
				{
					method: "POST",
					credentials: "include",

					headers: {
						"Content-Type": "application/json",
						Accept: "application/json",
						"X-XSRF-TOKEN": xsrfToken,
					},

					body: JSON.stringify({
						code,
					}),
				}
			);

			const data = await response.json();

			if (!response.ok) {
				throw new Error(
					data.message ||
					"Invalid authentication code"
				);
			}

			// console.log("2FA SUCCESS:", data);

			await refreshUser();
			navigate("/profile");

		} catch (error) {
			setError(error.message);
		} finally {
			setIsSubmitting(false);
		}
	}

	return (
		<main className="TwoFactorPage">
			<section className="TwoFactorCard">

				<div className="TwoFactorIcon">
					🔐
				</div>

				<h1 className="TwoFactorTitle">
					Two-factor authentication
				</h1>

				<p className="TwoFactorDescription">
					Enter the 6-digit code from your
					authenticator app to continue.
				</p>

				<form
					className="TwoFactorForm"
					onSubmit={handleSubmit}
				>
					<input
						type="text"
						inputMode="numeric"
						autoComplete="one-time-code"
						maxLength={6}
						value={code}
						onChange={(event) =>
							setCode(
								event.target.value.replace(
									/\D/g,
									""
								)
							)
						}
						placeholder="123456"
						className="TwoFactorInput"
						autoFocus
						required
					/>

					{error && (
						<p className="TwoFactorError">
							{error}
						</p>
					)}

					<button
						type="submit"
						className="TwoFactorButton"
						disabled={
							isSubmitting ||
							code.length !== 6
						}
					>
						{isSubmitting
							? "Verifying..."
							: "Verify"}
					</button>
				</form>

				<button
					type="button"
					className="TwoFactorBack"
					onClick={() => navigate("/login")}
				>
					Back to login
				</button>

			</section>
		</main>
	);
}