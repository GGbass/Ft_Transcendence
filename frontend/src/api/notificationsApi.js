// api/notificationsApi.js
// Assumed endpoints, adjust to your backend:
// GET  /api/notifications                         -> [{ id, type, from, text }]
// POST /api/friend-requests/:id/accept | decline  -> friend (accept) / {} (decline)
// DELETE /api/notifications/:id

export async function requestNotifications()
{
	const response = await fetch("/api/notifications");
	if (!response.ok)
	{
		throw new Error("Notifications request failed");
	}
	return response.json();
}

export async function requestAnswerFriendRequest(id, action)
{
	const response = await fetch(`/api/friend-requests/${id}/${action}`, {
		method: "POST",
	});
	if (!response.ok)
	{
		throw new Error("Friend request answer failed");
	}
	return response.json();
}

export async function requestDismissNotification(id)
{
	const response = await fetch(`/api/notifications/${id}`, { method: "DELETE" });
	if (!response.ok)
	{
		throw new Error("Dismiss notification failed");
	}
}