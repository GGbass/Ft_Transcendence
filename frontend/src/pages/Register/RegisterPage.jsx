import "./RegisterPage.css";
import { translations } from "../../lib/translations";

function RegistrationForm()
{
	return (
		<form className="RegistrationForm">
			<label className="userName">
				ENTER YOUR USERNAME
				<input type="text" name="username" />
			</label>

			<label className="email">
				ENTER YOUR EMAIL
				<input type="email" name="email" />
			</label>

			<label className="password">
				ENTER YOUR PASSWORD
				<input type="password" name="password" />
			</label>

			<button type="submit">Register</button>
		</form>
	);
}

export default function RegisterPage({ selectedLanguage }) 
{
	const currentTranslations = translations[selectedLanguage.code];

	return (
		<div>
			<section className="mx-auto max-w-3xl px-6 py-16 text-left text-white">
				<h1 className="text-4xl font-bold tracking-tight">
					{currentTranslations.registerTitle}
				</h1>
				<p className="mt-3 text-slate-200">
					{currentTranslations.registerDescription}
				</p>
			</section>
			<RegistrationForm />
		</div>
	);
}
