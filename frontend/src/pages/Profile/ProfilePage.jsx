// profilePage.jsx

import { useState, useEffect } from "react";
import PageBackground from "../../components/imgs/PageBackground/HomeBackground.jsx";
import { translations } from "../../lib/translations";
import { apiUrl } from "../../lib/serviceOrigins";
import "./ProfilePage.css";

const DEFAULT_AVATARS = [
	"crystal_mouler.png",
	"fire_knight.png",
	"monk.png",
	"water_princess.png",
];

const MAX_AVATAR_UPLOAD_BYTES = 3 * 1024 * 1024;

function getStoredAvatar(profileId) {
	if (!profileId) return null;
	try {
		return window.localStorage.getItem(`profile-avatar:${profileId}`);
	} catch {
		return null;
	}
}

function getCookie(name) {
	const cookies = document.cookie.split("; ");

	const cookie = cookies.find((row) =>
		row.startsWith(`${name}=`)
	);

	if (!cookie) {
		return null;
	}

	return decodeURIComponent(
		cookie.substring(name.length + 1)
	);
}

function storeAvatar(profileId, avatarUrl) {
	if (!profileId) return;
	try {
		window.localStorage.setItem(`profile-avatar:${profileId}`, avatarUrl);
	} catch {
		// localStorage unavailable (e.g. private browsing): selection just won't persist
	}
}

// existing profiles get a default look; new accounts (backend flags isNewAccount) stay blank until the user picks one
function applyAvatarPreset(profileData) {
	if (!profileData) return profileData;

	const stored = getStoredAvatar(profileData.id);
	if (stored) return { ...profileData, avatarUrl: stored };
	if (profileData.isNewAccount) return profileData;

	return {
		...profileData,
		avatarUrl: profileData.avatarUrl ?? DEFAULT_AVATARS[0],
	};
}

// used to simulate a logged-in profile while there is no backend connection


async function fetchProfileData({
	ignore,
	setProfile,
	setMatchHistory,
	setLoadError,
	setIsLoading,
}) {
	try {
		const profileRes = await fetch(
			apiUrl("/api/profile"),
			{
				credentials: "include",
				headers: {
					Accept: "application/json",
				},
			}
		);

		if (!profileRes.ok) {
			throw new Error(
				`Profile request failed: ${profileRes.status}`
			);
		}

		const profileData = await profileRes.json();

		console.log("PROFILE FROM LARAVEL:", profileData);

		if (!ignore()) {
			setProfile(profileData);

			// Temporary until match-history API exists
			setMatchHistory([]);

			setLoadError(null);
			setIsLoading(false);
		}

		} catch (error) {
			console.error(
				"PROFILE LOAD ERROR:",
				error
			);

			if (!ignore()) {
				setProfile(null);
				setMatchHistory([]);
				setLoadError("Unable to load profile");
				setIsLoading(false);
			}
		}
}

async function saveProfile({
	name,
	username,
	bio,
	avatar,
	setProfile,
	setIsEditing,
}) {
	try {
		const xsrfToken = getCookie("XSRF-TOKEN");

		// 1. Update profile information
		const res = await fetch(
			apiUrl("/api/profile"),
			{
				method: "PUT",
				credentials: "include",

				headers: {
					"Content-Type": "application/json",
					Accept: "application/json",
					"X-XSRF-TOKEN": xsrfToken,
				},

				body: JSON.stringify({
					name,
					username,
					bio,
				}),
			}
		);

		const data = await res
			.json()
			.catch(() => null);

		console.log("PROFILE UPDATE STATUS:", res.status);
		console.log("PROFILE UPDATE RESPONSE:", data);

		if (!res.ok) {
			throw new Error(
				data?.message ||
				"Profile update failed"
			);
		}

		// 2. Save preset avatar
		let avatarResult = null;

		if (avatar) {
			avatarResult =
				await selectPresetAvatar(avatar);
		}

		// 3. Update React state
		setProfile((prev) => ({
			...prev,
			...(data.profile ?? {}),
			avatar:
				avatarResult?.avatar ??
				avatar ??
				prev.avatar,
		}));

		setIsEditing(false);

	} catch (error) {
		console.error(
			"PROFILE UPDATE ERROR:",
			error
		);
	}
}

function handleAvatarUpload(event, setDraftAvatar, setAvatarError) {
	const files = event.target.files;
	setAvatarError(null);

	if (!files || files.length === 0) return;

	if (files.length > 1) {
		setAvatarError("avatarSingleFileError");
		event.target.value = "";
		return;
	}

	const file = files[0];

	if (file.size > MAX_AVATAR_UPLOAD_BYTES) {
		setAvatarError("avatarTooLargeError");
		event.target.value = "";
		return;
	}

	const reader = new FileReader();
	reader.onload = () => setDraftAvatar(reader.result);
	reader.readAsDataURL(file);
}

async function uploadAvatar(file) {
	const formData = new FormData();

	formData.append("avatar", file);

	const xsrfToken = getCookie("XSRF-TOKEN");

	const response = await fetch(
		apiUrl("/api/profile/avatar"),
		{
			method: "POST",
			credentials: "include",

			headers: {
				Accept: "application/json",
				"X-XSRF-TOKEN": xsrfToken,
			},

			body: formData,
		}
	);

	if (!response.ok) {
		throw new Error("Avatar upload failed");
	}

	return response.json();
}

async function selectPresetAvatar(avatar) {
	const xsrfToken = getCookie("XSRF-TOKEN");

	const response = await fetch(
		apiUrl("/api/profile/avatar/preset"),
		{
			method: "PATCH",
			credentials: "include",

			headers: {
				"Content-Type": "application/json",
				Accept: "application/json",
				"X-XSRF-TOKEN": xsrfToken,
			},

			body: JSON.stringify({
				avatar,
			}),
		}
	);

	if (!response.ok) {
		throw new Error("Unable to update avatar");
	}

	return response.json();
}

function renderAvatarGrid({
	draftAvatar,
	setDraftAvatar,
}) {
	return (
		<div className="AvatarGrid">
			{DEFAULT_AVATARS.map((avatar) => {
				const url =
					`http://localhost:8000/images/avatars/${avatar}`;

				return (
					<button
						key={avatar}
						type="button"
						className={
							draftAvatar === avatar
								? "AvatarOption AvatarOptionSelected"
								: "AvatarOption"
						}
						onClick={() =>
							setDraftAvatar(avatar)
						}
					>
						<img
							src={url}
							alt={avatar}
							className="AvatarOptionImage"
						/>
					</button>
				);
			})}
		</div>
	);
}

function renderEditModal({
	currentTranslations,
	profile,
	draftName,
	setDraftName,
	draftUsername,
	setDraftUsername,
	draftBio,
	setDraftBio,
	draftAvatar,
	setDraftAvatar,
	avatarError,
	setAvatarError,
	setProfile,
	setIsEditing,
}) {
	return (
		<div className="EditModalOverlay">
			<div className="EditModalCard">
				<h2 className="SectionTitle">
					{currentTranslations.editProfileTitle}
				</h2>

				<label
					className="EditFieldLabel"
					htmlFor="name-input"
				>
					Name
				</label>

				<input
					id="name-input"
					type="text"
					className="EditTextInput"
					value={draftName}
					onChange={(event) =>
						setDraftName(event.target.value)
					}
				/>

				<label
						className="EditFieldLabel"
						htmlFor="bio-input"
					>
						Bio
					</label>

					<textarea
						id="bio-input"
						className="EditTextInput"
						value={draftBio}
						onChange={(event) =>
							setDraftBio(event.target.value)
						}
						maxLength={500}
						rows={4}
						placeholder="Tell other players something about you..."
					/>
				<p className="EditFieldLabel">
					{currentTranslations.chooseAvatarLabel}
				</p>
				{renderAvatarGrid({ draftAvatar, setDraftAvatar })}

				<label className="UploadAvatarButton" htmlFor="avatar-upload">
					{currentTranslations.uploadAvatarLabel}
					<input
						id="avatar-upload"
						type="file"
						accept="image/*"
						className="HiddenFileInput"
						onChange={(event) =>
							handleAvatarUpload(
								event,
								setDraftAvatar,
								setAvatarError,
							)
						}
					/>
					Load Avatar
				</label>
				{avatarError && (
					<p className="StatusMessage ErrorMessage">
						{currentTranslations[avatarError]}
					</p>
				)}

				<div className="EditModalActions">
				<button
					type="button"
					className="PlayLaunchButton"
					onClick={() =>
						saveProfile({
							name: draftName,
							username: draftUsername,
							bio: draftBio,
							avatar: draftAvatar,
							setProfile,
							setIsEditing,
						})
					}
				>
					{currentTranslations.saveLabel ?? "Save"}
				</button>

				<button
					type="button"
					className="CancelButton"
					onClick={() => setIsEditing(false)}
				>
					{currentTranslations.cancelLabel ?? "Cancel"}
				</button>
				</div>
			</div>
		</div>
	);
}

function renderProfileHeader({ profile, currentTranslations, onEditClick }) {
	return (
		<div className="ProfileHeader">
		<div className="AvatarBox">
			<img
				src={getAvatarUrl(profile.avatar)}
				alt={profile.username}
				className="AvatarImage"
			/>
		</div>

			<div className="ProfileInfo">
				<div className="ProfileNameRow">
					<h1 className="ProfileUsername">
						{profile.username}
					</h1>

					<span
						className={
							profile.is_online
								? "OnlineStatus Online"
								: "OnlineStatus Offline"
						}
					>
						{profile.is_online
							? "Online"
							: "Offline"}
					</span>
				</div>

				<p className="ProfileStats">
					{currentTranslations.wins}: {profile.wins} •{" "}
					{currentTranslations.losses}: {profile.losses}
				</p>

				<button
					type="button"
					className="EditProfileButton"
					onClick={onEditClick}
				> Update Profile
					{currentTranslations.editProfileButton}
				</button>
			</div>
		</div>
	);
}

function renderMatchCard(match, currentTranslations) {
	const isWin = match.result === "win";

	return (
		<li key={match.id} className="MatchCard">
			<span
				className={
					isWin ? "MatchResult MatchWin" : "MatchResult MatchLoss"
				}
			>
				{isWin ? currentTranslations.win : currentTranslations.loss}
			</span>
			<span className="MatchOpponent">
				{currentTranslations.vs} {match.opponent}
			</span>
			<span className="MatchDate">{match.date}</span>
		</li>
	);
}

function renderMatchHistory(matchHistory, currentTranslations) {
	return (
		<div className="MatchHistorySection">
			<h2 className="SectionTitle">
				{currentTranslations.matchHistoryTitle}
			</h2>

			{matchHistory.length === 0 ? (
				<p className="StatusMessage">{currentTranslations.noMatches}</p>
			) : (
				<ul className="MatchList">
					{matchHistory.map((match) =>
						renderMatchCard(match, currentTranslations),
					)}
				</ul>
			)}
		</div>
	);
}

function getAvatarUrl(avatar) {
	if (!avatar) {
		return "http://localhost:8000/images/avatars/crystal_mouler.png";
	}

	if (avatar.startsWith("avatars/")) {
		return `http://localhost:8000/storage/${avatar}`;
	}

	return `http://localhost:8000/images/avatars/${avatar}`;
}

function renderProfileContent({
	isLoading,
	loadError,
	profile,
	matchHistory,
	currentTranslations,
	isEditing,
	setIsEditing,
	draftName,
	setDraftName,
	draftUsername,
	setDraftUsername,
	draftBio,
	setDraftBio,
	draftAvatar,
	setDraftAvatar,
	avatarError,
	setAvatarError,
	setProfile,
}) {
	if (isLoading) {
		return (
			<p className="StatusMessage">
				{currentTranslations.profileLoading}
			</p>
		);
	}

	if (loadError) {
		return <p className="StatusMessage ErrorMessage">{loadError}</p>;
	}

	if (!profile) {
	return (
		<p className="StatusMessage">
			Profile not available
		</p>
	);
}

	return (
		<section className="ProfileContainer">
			{renderProfileHeader({
				profile,
				currentTranslations,
				onEditClick: () => {
					setAvatarError(null);
					setIsEditing(true);
				},
			})}
		{renderMatchHistory(
			matchHistory,
			currentTranslations
		)}

			{isEditing &&
				renderEditModal({
				currentTranslations,
				profile,
				draftName,
				setDraftName,
				draftUsername,
				setDraftUsername,
				draftBio,
				setDraftBio,
				draftAvatar,
				setDraftAvatar,
				avatarError,
				setAvatarError,
				setProfile,
				setIsEditing,
				})}
		</section>
	);
}

export default function ProfilePage({ selectedLanguage }) {
	const currentTranslations =
		translations[selectedLanguage.code];

	const [profile, setProfile] = useState(null);
	const [matchHistory, setMatchHistory] = useState([]);
	const [isLoading, setIsLoading] = useState(true);
	const [loadError, setLoadError] = useState(null);

	const [draftName, setDraftName] = useState("");
	const [isEditing, setIsEditing] = useState(false);
	const [draftUsername, setDraftUsername] = useState("");
	const [draftAvatar, setDraftAvatar] = useState(null);
	const [draftBio, setDraftBio] = useState("");
	const [avatarError, setAvatarError] = useState(null);
	

	useEffect(() => {
		let ignoreFlag = false;

		fetchProfileData({
			ignore: () => ignoreFlag,
			setProfile,
			setMatchHistory,
			setLoadError,
			setIsLoading,
		});

		return () => {
			ignoreFlag = true;
		};
	}, [currentTranslations.profileLoadFailed]);

	useEffect(() => {
		if (profile) {
			setDraftName(profile.name ?? "");
			setDraftUsername(profile.username ?? "");
			setDraftBio(profile.bio ?? "");
			setDraftAvatar(profile.avatar ?? null);
		}
	}, [profile]);

	return (
		<PageBackground>
			{renderProfileContent({
			isLoading,
			loadError,
			profile,
			matchHistory,
			currentTranslations,
			isEditing,
			setIsEditing,
			draftName,
			setDraftName,
			draftUsername,
			setDraftUsername,
			draftBio,
			setDraftBio,
			draftAvatar,
			setDraftAvatar,
			avatarError,
			setAvatarError,
			setProfile,
			})}
		</PageBackground>
	);
}


