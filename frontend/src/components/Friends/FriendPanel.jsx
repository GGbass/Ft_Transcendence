import "./FriendPanel.css";
import { translations } from "../../lib/translations";
import FriendHandler from "./FriendHandler";
import NotificationPanel from "../Notify/NotificationPanel";

const DEFAULT_FRIENDS = [
	{ id: "1", name: "Ana", status: "online" },
	{ id: "2", name: "Marc\n", status: "ingame" },
	{ id: "3", name: "Leo", status: "offline" },
	
];

import { useState } from "react";

const STATUS_DOT = {
	online: "FriendDot FriendDotOnline",
	ingame: "FriendDot FriendDotInGame",
	offline: "FriendDot FriendDotOffline",
};

function renderFriend(friend, statusLabels) {
	return (
		<li key={friend.id} className="FriendItem">
			<span className="FriendAvatar">{friend.name[0].toUpperCase()}</span>
			<div className="FriendInfo">
				<span className="FriendName">{friend.name}</span>
				<span className="FriendStatus">
					{statusLabels[friend.status]}
				</span>
			</div>
			<span className={STATUS_DOT[friend.status]} />
		</li>
	);
}

function renderFriends(friends, statusLabels, emptyLabel) {
	if (friends.length === 0) {
		return <p className="FriendEmpty">{emptyLabel}</p>;
	}
	return (
		<div className="FriendList">
			{friends.map((friend) => renderFriend(friend, statusLabels))}
		</div>
	);
}

function renderToggle(isOpen, onToggle, label) {
	return (
		<button
			type="button"
			className="FriendToggle"
			onClick={onToggle}
			aria-expanded={isOpen}
			aria-controls="friend-card"
		>
			<span className="FriendToggleArrow">{isOpen ? "▶" : "◀"}</span>
			<span className="FriendToggleLabel">{label}</span>
		</button>
	);
}

/* Mensaje para  Randolph del futuro que tenemos que terminar esto en 10 dias */
/* later we have the change friends for the reals list taken from the backend */
export default function FriendPanel({
	selectedLanguage,
	friends: initialFriends = DEFAULT_FRIENDS,
})
{
	const currentTranslations = translations[selectedLanguage.code];
	const [isOpen, setIsOpen] = useState(false);
	const [friends, setFriends] = useState(initialFriends);
	const panelClass = isOpen
		? "FriendPanel FriendPanelOpen"
		: "FriendPanel FriendPanelClosed";

	function handleFriendAdded(newFriend) {
		setFriends((prev) => [...prev, newFriend]);
	}

	return (
		<aside className={panelClass}>
			{renderToggle(
				isOpen,
				() => setIsOpen((prev) => !prev),
				currentTranslations.friendsTitle,
			)}

			<div id="friend-card" className="FriendCard">
				<h2 className="FriendTitle">
					{currentTranslations.friendsTitle}
				</h2>
				<div className="FriendBody">
					{renderFriends(
						friends,
						currentTranslations.friendStatus,
						currentTranslations.friendsEmpty,
					)}
					<FriendHandler
						selectedLanguage={selectedLanguage}
						onAdded={handleFriendAdded}
					/>
				</div>
				<div className="NotificationWrapper">
					<NotificationPanel selectedLanguage={selectedLanguage} />
				</div>
			</div>
		</aside>
	);
}
