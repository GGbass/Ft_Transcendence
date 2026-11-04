import { useState } from "react";
import { apiUrl } from "../../lib/serviceOrigins";

function getCookie(name) {
	const cookie = document.cookie
		.split("; ")
		.find((row) =>
			row.startsWith(`${name}=`)
		);

	if (!cookie) {
		return null;
	}

	return decodeURIComponent(
		cookie.substring(name.length + 1)
	);
}

export default function useAddFriend(
	onAdded,
	defaultError
) {
	const [name, setName] = useState("");
	const [errorMessage, setErrorMessage] =
		useState(null);

	const [isSending, setIsSending] =
		useState(false);

	async function submit() {
		if (!name.trim()) {
			return;
		}

		setIsSending(true);
		setErrorMessage(null);

		try {
			const xsrfToken =
				getCookie("XSRF-TOKEN");

			const response = await fetch(
				apiUrl("/api/friends"),
				{
					method: "POST",
					credentials: "include",

					headers: {
						"Content-Type":
							"application/json",

						Accept:
							"application/json",

						"X-XSRF-TOKEN":
							xsrfToken,
					},

					body: JSON.stringify({
						username:
							name.trim(),
					}),
				}
			);

			const data =
				await response
					.json()
					.catch(() => null);

			// console.log(
			// 	"ADD FRIEND:",
			// 	data
			// );

			if (!response.ok) {
				throw new Error(
					data?.message ||
					defaultError
				);
			}

			onAdded(data.friend);

			setName("");

		} catch (error) {
			setErrorMessage(
				error.message ||
				defaultError
			);
		} finally {
			setIsSending(false);
		}
	}

	return {
		name,
		setName,
		errorMessage,
		isSending,
		submit,
	};
}