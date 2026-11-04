// src/context/AuthProvider.jsx
import React, { createContext, useEffect, useState } from "react";
import { loginApi, logoutApi, getProfileApi } from "../api/auth";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
	const [user, setUser] = useState(null);
	const [status, setStatus] = useState("idle"); // idle | loading | authenticated | unauthenticated

	useEffect(() => {
		// try to load profile on mount (session cookie or token)
		let mounted = true;
		(async () => {
			setStatus("loading");
			try {
				const profile = await getProfileApi();
				if (!mounted) return;
				setUser(profile);
				setStatus("authenticated");
			} catch {
				if (!mounted) return;
				setUser(null);
				setStatus("unauthenticated");
			}
		})();
		return () => { mounted = false; };
	}, []);

	async function login(credentials) {
		// console.log("3. AUTH PROVIDER LOGIN:", credentials.email);

		try {
			const data = await loginApi(credentials);

			// console.log("4. LOGIN API RESPONSE:", data);

			if (data.two_factor_required) {
				return {
					ok: true,
					data,
				};
			}

			setUser(data.user);
			setStatus("authenticated");

			return {
				ok: true,
				data,
			};

		} catch (error) {
			console.error("LOGIN API ERROR:", error);

			setUser(null);
			setStatus("unauthenticated");

			return {
				ok: false,
				error: error.message,
			};
		}
	}

	async function refreshUser()
	{
		try {
			const profile = await getProfileApi();

			setUser(profile);
			setStatus("authenticated");

			return {
				ok: true,
				user: profile,
			};
		} catch (error) {
			console.error(
				"REFRESH USER ERROR:",
				error
			);

			setUser(null);
			setStatus("unauthenticated");

			return {
				ok: false,
			};
		}
	}

	async function logout() {
		try {
			await logoutApi();
		} finally {
			setUser(null);
			setStatus("unauthenticated");
		}
	}

		return (
		<AuthContext.Provider
			value={{
				user,
				status,
				login,
				logout,
				refreshUser,
			}}
		>
			{children}
		</AuthContext.Provider>
	);
}
