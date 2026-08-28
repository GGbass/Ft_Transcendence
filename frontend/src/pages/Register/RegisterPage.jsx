import "./RegisterPage.css";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { translations } from "../../lib/translations";
import RegisterPageBackground from "../../components/imgs/RegisterPage/Register.jsx";

// Proxied by vite.config.js ("api" -> http://127.0.0.1:8000) to the backend.
const REGISTER_ENDPOINT = "/api/register";

function	printRegisterData(data)
{
	console.log(data);
	console.log(data.REGISTER_ENDPOINT);
	console.log("User:" + data.username);
	console.log("Email:" + data.email);
	console.log("Password:" + data.password);
	return (
		<div>
			<p>{JSON.stringify(data)}</p>
			<p>{REGISTER_ENDPOINT}</p>
		</div>
	);
}

async function OnSubmit(data)
{
	printRegisterData(data);
	setSubmitStatus(null); // reseting status
	try 
	{
		const response = await fetch(REGISTER_ENDPOINT,
		{
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				username: data.username,
				email: data.email,
				password: data.password,
				}),
		});
		if (!response.ok)
		{
			throw new Error("Registration request failed");
		}
		setSubmitStatus("success");
		printRegisterData(data);
		return {ok: true};
	}
	catch (error)
	{
		setSubmitStatus("error");
		printRegisterData(data);
		return {ok: false};
	}
}

function RegistrationForm({ currentTranslations })
{
	const [submitStatus, setSubmitStatus] = useState(null); // "success" | "error" | null

	const {
	register,
	handleSubmit,
	watch,
	formState: { errors, isSubmitting },
	} = useForm({
	defaultValues: {
		username: "",
		email: "",
		password: "",
		repeatPassword: "",
	},});

// 1) Runs only after every field passes its own validation rule below.
// 2) `data` already holds the checked, trimmed values react-hook-form collected.

	const handleFormSubmit = (data) => OnSubmit(data);

	return (
	<form
		className="RegistrationForm"
		onSubmit={handleSubmit(handleFormSubmit)}
		noValidate
	>
	<label className="FormField">
		{currentTranslations.registerUsernameLabel}
		<input
			className="FormInput"
			type="text"
			{...register("username", {
			  required: currentTranslations.errorRequired,
			})}
		/>
		{errors.username && (
		<p className="FormError">{errors.username.message}</p>
		)}
	</label>

	<label className="FormField">
		{currentTranslations.registerEmailLabel}
		<input
			className="FormInput"
			type="email"
			{...register("email", {
			required: currentTranslations.errorRequired,
			pattern: {
				value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
				message: currentTranslations.errorEmailInvalid,
			},
			})}
	/>

	{errors.email && <p className="FormError">{errors.email.message}</p>}
	</label>
      <label className="FormField">
        {currentTranslations.registerPasswordLabel}
        <input
          className="FormInput"
          type="password"
          {...register("password", {
            required: currentTranslations.errorRequired,
            minLength: {
              value: 8,
              message: currentTranslations.errorPasswordMinLength,
            },
          })}
        />
        {errors.password && (
          <p className="FormError">{errors.password.message}</p>
        )}
      </label>

      <label className="FormField">
        {currentTranslations.registerRepeatPasswordLabel}
        <input
          className="FormInput"
          type="password"
          {...register("repeatPassword", {
            required: currentTranslations.errorRequired,
            validate: (value) =>
              value === watch("password") ||
              currentTranslations.errorPasswordMismatch,
          })}
        />
        {errors.repeatPassword && (
          <p className="FormError">{errors.repeatPassword.message}</p>
        )}
      </label>

      <button className="FormSubmit" type="submit" disabled={isSubmitting}>
        {isSubmitting
          ? currentTranslations.registerButtonLoading
          : currentTranslations.registerButtonLabel}
      </button>

      {submitStatus === "success" && (
        <p className="FormSuccess">{currentTranslations.registerSuccess}</p>
      )}
      {submitStatus === "error" && (
        <p className="FormError">{currentTranslations.registerFailed}</p>
      )}
    </form>
  );
}

export default function RegisterPage({ selectedLanguage })
{
	const currentTranslations = translations[selectedLanguage.code];

	return (
		<RegisterPageBackground>
			<section className="mx-auto max-w-3xl px-6 py-16 text-left text-white">
				<h1 className="text-4xl font-bold tracking-tight">
					{currentTranslations.registerTitle}
				</h1>
				<p className="mt-3 text-slate-200">
					{currentTranslations.registerDescription}
				</p>
			</section>
		<RegistrationForm currentTranslations={currentTranslations} />
		</RegisterPageBackground>
  );
}
