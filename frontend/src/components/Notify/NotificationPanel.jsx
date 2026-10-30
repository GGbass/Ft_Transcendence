// NotificationPanel.jsx
import { useState } from "react";
import { translations } from "../../lib/translations";
import useNotifications from "./useNotification.jsx";
import "./NotificationPanel.css";

function renderFriendRequestActions(notification, labels, onAnswer) {
	return (
		<div className="NotificationActions">
			<button
				type="button"
				className="NotificationAccept"
				onClick={() => onAnswer(notification.id, "accept")}
			>
				{labels.accept}
			</button>
			<button
				type="button"
				className="NotificationDecline"
				onClick={() => onAnswer(notification.id, "decline")}
			>
				{labels.decline}
			</button>
		</div>
	);
}

function renderInfoActions(notification, labels, onAnswer, onDismiss) {
	return (
		<div className="NotificationActions">
			<button
				type="button"
				className="NotificationDecline"
				onClick={() => onDismiss(notification.id)}
			>
				{labels.dismiss}
			</button>
		</div>
	);
}

function renderNotification(notification, labels, onAnswer, onDismiss) {
	const isRequest = notification.type === "friend_request";

	return (
		<li key={notification.id} className="NotificationItem">
			<p className="NotificationText">
				<span className="NotificationFrom">{notification.from}</span>{" "}
				{isRequest ? labels.friendRequest : notification.text}
			</p>
			{isRequest
				? renderFriendRequestActions(notification, labels, onAnswer)
				: renderInfoActions(notification, labels, onAnswer, onDismiss)}
		</li>
	);
}

function renderNotifications(
	notifications,
	labels,
	emptyLabel,
	onAnswer,
	onDismiss,
) {
	if (notifications.length === 0) {
		return <p className="NotificationEmpty">{emptyLabel}</p>;
	}
	return (
		<ul className="NotificationList">
			{notifications.map((item) =>
				renderNotification(item, labels, onAnswer, onDismiss),
			)}
		</ul>
	);
}

function renderBadge(count) {
	if (count === 0) {
		return null;
	}
	return <span className="NotificationBadge">{count}</span>;
}

function renderToggle(isOpen, onToggle, label, count) {
	return (
		<button
			type="button"
			className="NotificationToggle"
			onClick={onToggle}
			aria-expanded={isOpen}
			aria-controls="notification-card"
		>
			{renderBadge(count)}
			<span className="NotificationToggleLabel">{label}</span>
		</button>
	);
}

export default function NotificationPanel({
	selectedLanguage,
	onFriendAccepted,
}) {
	const currentTranslations = translations[selectedLanguage.code];
	const [isOpen, setIsOpen] = useState(false);
	const { notifications, answerFriendRequest, dismiss } =
		useNotifications(onFriendAccepted);
	const panelClass = isOpen
		? "NotificationPanel NotificationPanelOpen"
		: "NotificationPanel NotificationPanelClosed";

	return (
		<aside className={panelClass}>
			{renderToggle(
				isOpen,
				() => setIsOpen((prev) => !prev),
				currentTranslations.notificationsTitle,
				notifications.length,
			)}

			{/* <div id="notification-card" className="NotificationCard">
				<h2 className="NotificationTitle">
					{currentTranslations.notificationsTitle}
				</h2>
				<div className="NotificationBody">
					{renderNotifications(
						notifications,
						currentTranslations.notificationLabels,
						currentTranslations.notificationsEmpty,
						answerFriendRequest,
						dismiss,
					)}
				</div>
			</div> */}
		</aside>
	);
}
