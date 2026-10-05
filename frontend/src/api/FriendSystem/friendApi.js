
export async function requestAddFriend(name)
{
	const response = await fetch("/api/friends", {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ name }),
	});
	if (!response.ok)
	{
		throw new Error("Add friend request failed");
	}
	return response.json();
}
