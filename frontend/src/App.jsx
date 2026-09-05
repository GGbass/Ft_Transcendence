import { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Header from "./components/Header/Header.jsx";
import { languages } from "./lib/translations";

import HomePage from "./pages/Home/HomePage.jsx";
import RegisterPage from "./pages/Register/RegisterPage.jsx";
import Testing from "./pages/Testing/Testing.jsx";
import PlayPage from "./pages/Play/PlayPage.jsx";
import LoginPage from "./pages/Login/LoginPage.jsx";
import ProfilePage from "./pages/Profile/ProfilePage.jsx";

const LANGUAGE_STORAGE_KEY = "site-language";

function resolveInitialLanguage()
{
	if (typeof window === "undefined") {
		return languages[0];
	}

	const savedCode = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
	const savedLanguage = languages.find((language) => language.code === savedCode);

	return savedLanguage ?? languages[0];
}

export default function App()
{
	const [selectedLanguage, setSelectedLanguage] = useState(resolveInitialLanguage);

	useEffect(() => {
		if (typeof window !== "undefined") {
			window.localStorage.setItem(LANGUAGE_STORAGE_KEY, selectedLanguage.code);
		}
	}, [selectedLanguage]);

	return (
		<>
			<Header
				selectedLanguage={selectedLanguage}
				onSelectLanguage={setSelectedLanguage}
			/>
			<Routes>
				<Route
					path="/"
					element={<HomePage selectedLanguage={selectedLanguage} />}
				/>
				<Route
					path="/register"
					element={<RegisterPage selectedLanguage={selectedLanguage} />}
				/>
				<Route path="*" element={<Navigate to="/" replace />} />
				<Route
					path="/testing"
					element={<Testing selectedLanguage={selectedLanguage} />}
				/>
				<Route
					path="/play"
					element={<PlayPage selectedLanguage={selectedLanguage} />}
				/>
				<Route
					path="/login"
					element={<LoginPage selectedLanguage={selectedLanguage} />}
				/>
				{/* if user is logged in, show profile route */}
				<Route
					path="/profile"
					element={<ProfilePage selectedLanguage={selectedLanguage} />}
				/>
			</Routes>
		</>
	);
}
