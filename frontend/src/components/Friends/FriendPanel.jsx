import "./FriendPanel.css";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

import { translations } from "../../lib/translations";
import { apiUrl } from "../../lib/serviceOrigins";

import FriendHandler from "./FriendHandler";
import NotificationPanel from "../Notify/NotificationPanel";

const STATUS_DOT = {
	online: "FriendDot FriendDotOnline",
	ingame: "FriendDot FriendDotInGame",
	offline: "FriendDot FriendDotOffline",
};

function getAvatarUrl(avatar) {
	if (!avatar) {
		return "http://localhost:8000/images/avatars/crystal_mouler.png";
	}

	if (avatar.startsWith("avatars/")) {
		return `http://localhost:8000/storage/${avatar}`;
	}

	return `http://localhost:8000/images/avatars/${avatar}`;
}

function renderFriend(friend, statusLabels) {
	return (
		<li key={friend.id} className="FriendItem">

			<div className="FriendAvatar">
				<img
					src={getAvatarUrl(friend.avatar)}
					alt={friend.name}
					className="FriendAvatarImage"
				/>
			</div>

			<div className="FriendInfo">
				<span className="FriendName">
					{friend.name}
				</span>

				<span className="FriendStatus">
					{statusLabels?.[friend.status] ?? friend.status}
				</span>
			</div>

			<span
				className={
					STATUS_DOT[friend.status] ??
					STATUS_DOT.offline
				}
			/>
		</li>
	);
}

function renderFriends(
	friends,
	statusLabels,
	emptyLabel
) {
	if (friends.length === 0) {
		return (
			<p className="FriendEmpty">
				{emptyLabel}
			</p>
		);
	}

	return (
		<div className="FriendList">
			{friends.map((friend) =>
				renderFriend(
					friend,
					statusLabels
				)
			)}
		</div>
	);
}

function renderToggle(
	isOpen,
	onToggle,
	label
) {
	return (
		<button
			type="button"
			className="FriendToggle"
			onClick={onToggle}
			aria-expanded={isOpen}
			aria-controls="friend-card"
		>
			<span className="FriendToggleArrow">
				{isOpen ? "▶" : "◀"}
			</span>

			<span className="FriendToggleLabel">
				{label}
			</span>
		</button>
	);
}

export default function FriendPanel({ selectedLanguage,})
{
	const currentTranslations = translations[selectedLanguage.code];

	const [isOpen, setIsOpen] = useState(false);

	const [friends, setFriends] = useState([]);

	const [isLoading, setIsLoading] = useState(true);

	const [loadError, setLoadError] = useState(null);

	const panelClass = isOpen
		? "FriendPanel FriendPanelOpen"
		: "FriendPanel FriendPanelClosed";

	useEffect(() => {
		let cancelled = false;

		async function loadFriends() {
			try {
				const response = await fetch(
					apiUrl("/api/friends"),
					{
						credentials: "include",
						headers: {
							Accept:
								"application/json",
						},
					}
				);

				if (!response.ok) {
					throw new Error(
						`Unable to load friends: ${response.status}`
					);
				}

				const data =
					await response.json();

				console.log(
					"FRIENDS FROM LARAVEL:",
					data
				);

				if (!cancelled) {
					setFriends(
						data.friends ?? []
					);

					setLoadError(null);
				}

			}
			catch (error)
			{
				console.error(
					"FRIENDS ERROR:",
					error
				);

				if (!cancelled) {
					setLoadError(
						"Unable to load friends"
					);
				}
			}
			finally
			{
				if (!cancelled) {
					setIsLoading(false);
				}
			}
		}

		loadFriends();

		const timer = setInterval(
			loadFriends,
			30000
		);

		return () => {
			cancelled = true;
			clearInterval(timer);
		};
	}, []);

	function handleFriendAdded(newFriend) {
		setFriends((prev) => {
			const alreadyExists =
				prev.some(
					(friend) =>
						friend.id ===
						newFriend.id
				);

			if (alreadyExists) {
				return prev;
			}

			return [
				...prev,
				newFriend,
			];
		});
	}

	// Portal to body: the header's backdrop-blur makes it the containing block
	// of fixed descendants, which pushed the panel out of the viewport.
	return createPortal(
		<aside className={panelClass}>
			{renderToggle(
				isOpen,
				() =>
					setIsOpen(
						(prev) => !prev
					),
				currentTranslations.friendsTitle
			)}

			<div
				id="friend-card"
				className="FriendCard"
			>
				<h2 className="FriendTitle">
					{
						currentTranslations
							.friendsTitle
					}
				</h2>

				<div className="FriendBody">
					{isLoading ? (
						<p className="FriendEmpty">
							Loading friends...
						</p>
					) : loadError ? (
						<p className="FriendHandlerError">
							{loadError}
						</p>
					) : (
						renderFriends(
							friends,
							currentTranslations
								.friendStatus,
							currentTranslations
								.friendsEmpty
						)
					)}

					<FriendHandler
						selectedLanguage={
							selectedLanguage
						}
						onAdded={
							handleFriendAdded
						}
					/>
				</div>

				<div className="NotificationWrapper">
					<NotificationPanel
						selectedLanguage={
							selectedLanguage
						}
					/>
				</div>
			</div>
		</aside>,
		document.body
	);
}