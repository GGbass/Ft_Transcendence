import { useState, useEffect } from "react";
import PageBackground from "../../components/imgs/PageBackground/HomeBackground.jsx";
import { translations } from "../../lib/translations";
import { apiUrl } from "../../lib/serviceOrigins";
import ProfileData from "./Profile.json";
import EditProfile from "./EditProfile.jsx";
import MatchHistory from "../../components/History/MatchHistory.jsx";
import { getGameResults } from "../../api/Match/MatchHistory.js";
import { FAKE_MATCHES } from "../../api/Match/FakeMatches.js";
import "./ProfilePage.css";

// picks up any picture or gif dropped into ./avatars, keyed by filename
const avatarModules = import.meta.glob("./avatars/*", {
	eager: true,
	import: "default",
});

const DEFAULT_AVATARS = ProfileData.avatarOptions.map(
	(filename) => avatarModules[`./avatars/${filename}`],
);

const MAX_AVATAR_UPLOAD_BYTES = 3 * 1024 * 1024;

function getStoredAvatar(profileId) {
	if (!profileId) return null;
	try {
		return window.localStorage.getItem(`profile-avatar:${profileId}`);
	} catch {
		return null;
	}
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
function buildFakeProfile() {
	const { id, username, email } = ProfileData.profile;
	return { id, username, email, wins: 0, losses: 0, avatarUrl: null };
}

async function fetchProfileData({
	ignore,
	setProfile,
	setMatchHistory,
	setLoadError,
	setIsLoading,
}) {
	try {
		const [profileRes, matchHistory] = await Promise.all([
			fetch(apiUrl("/api/profile"), { credentials: "include" }),
			getGameResults(),
		]);

		if (!profileRes.ok) {
			throw new Error("Profile request failed");
		}

		const profileData = await profileRes.json();

		if (!ignore()) {
			setProfile(applyAvatarPreset(profileData));
			setMatchHistory(matchHistory);
			setIsLoading(false);
		}
	} catch {
		if (!ignore()) {
			setProfile(applyAvatarPreset(buildFakeProfile()));
			setMatchHistory(FAKE_MATCHES);
			setIsLoading(false);
		}
	}
}

async function saveProfile({
	profileId,
	username,
	avatarUrl,
	setProfile,
	setIsEditing,
}) {
	storeAvatar(profileId, avatarUrl);

	try {
		const res = await fetch(apiUrl("/api/profile"), {
			method: "PATCH",
			credentials: "include",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ username, avatarUrl }),
		});
		if (!res.ok) throw new Error("Profile update failed");
		const updated = await res.json();
		setProfile(updated);
	} catch {
		// no backend endpoint yet: apply locally so the UI still reflects the edit
		setProfile((prev) => ({ ...prev, username, avatarUrl }));
	}
	setIsEditing(false);
}

function handleAvatarUpload(event, setDraftAvatarUrl, setAvatarError) {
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
	reader.onload = () => setDraftAvatarUrl(reader.result);
	reader.readAsDataURL(file);
}

function renderAvatarGrid({ draftAvatarUrl, setDraftAvatarUrl }) {
	return (
		<div className="AvatarGrid">
			{DEFAULT_AVATARS.map((url) => (
				<button
					key={url}
					type="button"
					className={
						draftAvatarUrl === url
							? "AvatarOption AvatarOptionSelected"
							: "AvatarOption"
					}
					onClick={() => setDraftAvatarUrl(url)}
				>
					<img src={url} alt="" className="AvatarOptionImage" />
				</button>
			))}
		</div>
	);
}

function renderEditModal({
	currentTranslations,
	profile,
	draftUsername,
	setDraftUsername,
	draftAvatarUrl,
	setDraftAvatarUrl,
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

				<label className="EditFieldLabel" htmlFor="username-input">
					{currentTranslations.usernameLabel}
				</label>
				<input
					id="username-input"
					type="text"
					className="EditTextInput"
					value={draftUsername}
					onChange={(event) => setDraftUsername(event.target.value)}
				/>
				<p className="EditFieldLabel">
					{currentTranslations.chooseAvatarLabel}
				</p>
				{renderAvatarGrid({ draftAvatarUrl, setDraftAvatarUrl })}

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
								setDraftAvatarUrl,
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
								profileId: profile.id,
								username: draftUsername,
								avatarUrl: draftAvatarUrl,
								setProfile,
								setIsEditing,
							})
						}
					>
						Save
						{currentTranslations.saveLabel}
					</button>
					<button
						type="button"
						className="CancelButton"
						onClick={() => setIsEditing(false)}
					>
						Cancel
						{currentTranslations.cancelLabel}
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
				{profile.avatarUrl ? (
					<img
						src={profile.avatarUrl}
						alt={profile.username}
						className="AvatarImage"
					/>
				) : (
					<span className="AvatarImage AvatarFallback">
						{/* {profile.username?.charAt(0)?.toUpperCase()} */}
					</span>
				)}
			</div>

			<div className="ProfileInfo">
				<h1 className="ProfileUsername">{profile.username}</h1>
				<p className="ProfileStats">
					{currentTranslations.wins}: {profile.wins} •{" "}
					{currentTranslations.losses}: {profile.losses}
				</p>
				<button
					type="button"
					className="EditProfileButton"
					onClick={onEditClick}
				>
					Edit Avatar
					{currentTranslations.editProfileButton}
				</button>
			</div>
		</div>
	);
}

function renderProfileContent({
	isLoading,
	loadError,
	profile,
	matchHistory,
	currentTranslations,
	isEditing,
	setIsEditing,
	draftUsername,
	setDraftUsername,
	draftAvatarUrl,
	setDraftAvatarUrl,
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
			<MatchHistory
				matches={matchHistory}
				currentTranslations={currentTranslations}
			/>

			{isEditing &&
				renderEditModal({
					currentTranslations,
					profile,
					draftUsername,
					setDraftUsername,
					draftAvatarUrl,
					setDraftAvatarUrl,
					avatarError,
					setAvatarError,
					setProfile,
					setIsEditing,
				})}
		</section>
	);
}

export default function ProfilePage({ selectedLanguage }) {
	const currentTranslations = translations[selectedLanguage.code];

	const [profile, setProfile] = useState(null);
	const [matchHistory, setMatchHistory] = useState([]);
	const [isLoading, setIsLoading] = useState(true);
	const [loadError, setLoadError] = useState(null);

	const [isEditing, setIsEditing] = useState(false);
	const [draftUsername, setDraftUsername] = useState("");
	const [draftAvatarUrl, setDraftAvatarUrl] = useState(null);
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
			setDraftUsername(profile.username ?? "");
			setDraftAvatarUrl(profile.avatarUrl ?? null);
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
				draftUsername,
				setDraftUsername,
				draftAvatarUrl,
				setDraftAvatarUrl,
				avatarError,
				setAvatarError,
				setProfile,
				EditProfile,
			})}
		</PageBackground>
	);
}
