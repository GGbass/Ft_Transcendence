import { GAME_FRONTEND_ORIGIN } from "../../lib/serviceOrigins";

/** Answer the game iframe's profile request with the logged-in user; returns a cleanup function. */
export function listenForGameProfileRequest(getUser) {
	function handleMessage(event) {
		if (event.origin !== GAME_FRONTEND_ORIGIN) return;
		if (event.data?.type !== "profile-request") return;

		const user = getUser();
		const username = user?.username ?? user?.name;
		// only id and username leave the page: the game needs nothing else
		const profile =
			user?.id != null && username
				? { id: String(user.id), username }
				: null;

		console.log("Profile sent to game:", profile);
		event.source?.postMessage(
			{ type: "profile", profile },
			GAME_FRONTEND_ORIGIN,
		);
	}

	window.addEventListener("message", handleMessage);
	return () => window.removeEventListener("message", handleMessage);
}
