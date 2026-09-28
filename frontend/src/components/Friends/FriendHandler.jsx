// FriendHandler.jsx
import { translations } from "../../lib/translations";
import useAddFriend from "./addFriend.jsx";
import "./FriendHandler.css";

function renderError(errorMessage) {
	if (!errorMessage) {
		return null;
	}
	return <p className="FriendHandlerError">{errorMessage}</p>;
}

function renderInput(name, onChange, placeholder) {
	return (
		<input
			className="FriendHandlerInput"
			value={name}
			maxLength={20}
			onChange={(e) => onChange(e.target.value)}
			placeholder={placeholder}
		/>
	);
}

function renderButton(isSending, label) {
	return (
		<button
			type="submit"
			className="FriendHandlerButton"
			disabled={isSending}
		>
			{label}
		</button>
	);
}

export default function FriendHandler({ selectedLanguage, onAdded }) {
	const currentTranslations = translations[selectedLanguage.code];
	const { name, setName, errorMessage, isSending, submit } = useAddFriend(
		onAdded,
		currentTranslations.friendAddFailed,
	);

	function handleSubmit(event) {
		event.preventDefault();
		submit();
	}

	return (
		<form className="FriendHandler" onSubmit={handleSubmit}>
			<div className="FriendHandlerRow">
				{renderInput(
					name,
					setName,
					currentTranslations.friendAddPlaceholder,
				)}
				{renderButton(isSending, currentTranslations.friendAddButton)}
			</div>
			{renderError(errorMessage)}
		</form>
	);
}
