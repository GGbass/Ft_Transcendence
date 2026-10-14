// hooks/useNotifications.js
import { useState, useEffect } from "react";
import {
	requestNotifications,
	requestAnswerFriendRequest,
	requestDismissNotification,
} from "../../api/notificationsApi";

export default function useNotifications(onFriendAccepted) {
	const [notifications, setNotifications] = useState([]);

	useEffect(() => {
		let ignore = false;

		async function load() {
			try {
				const data = await requestNotifications();
				if (!ignore) {
					setNotifications(data);
				}
			} catch (error) {
				if (!ignore) {
					setNotifications([]);
				}
			}
		}
		load();
		return () => {
			ignore = true;
		};
	}, []);

	function removeNotification(id) {
		setNotifications((prev) => prev.filter((item) => item.id !== id));
	}

	async function answerFriendRequest(id, action) {
		try {
			const result = await requestAnswerFriendRequest(id, action);
			if (action === "accept") {
				onFriendAccepted(result);
			}
			removeNotification(id);
		} catch (error) {
			// keep the notification so the user can retry
		}
	}

	async function dismiss(id) {
		try {
			await requestDismissNotification(id);
			removeNotification(id);
		} catch (error) {
			// keep the notification so the user can retry
		}
	}
	return { notifications, answerFriendRequest, dismiss };
}
