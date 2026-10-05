// hooks/useAddFriend.js
import { useState } from "react";
import { requestAddFriend } from "../../api/FriendSystem/friendApi";

export default function useAddFriend(onAdded, failedMessage) {
	const [name, setName] = useState("");
	const [errorMessage, setErrorMessage] = useState("");
	const [isSending, setIsSending] = useState(false);

	async function submit() {
		const trimmedName = name.trim();
		if (!trimmedName || isSending) {
			return;
		}
		setIsSending(true);
		setErrorMessage("");
		try {
			onAdded(await requestAddFriend(trimmedName));
			setName("");
		} catch (error) {
			setErrorMessage(failedMessage);
		} finally {
			setIsSending(false);
		}
	}

	return { name, setName, errorMessage, isSending, submit };
}
