// profilePage.jsx

import { useState, useEffect } from "react";
import PageBackground from "../../components/imgs/PageBackground/HomeBackground.jsx";
import MatchHistory from "../../components/History/MatchHistory.jsx";
import { translations } from "../../lib/translations";
import { apiUrl } from "../../lib/serviceOrigins";
import {
	fetchMatchHistorySnapshot,
	getGameResults,
} from "../../api/Match/MatchHistory.js";
import { getLastMatchJson } from "../../api/Match/LastMatch.js";
import {
	getStoredMatchHistoryJson,
	subscribeToLastMatch,
	subscribeToMatchHistory,
} from "../../api/Match/matchStorage";
import "./ProfilePage.css";

/* import Exp from "index.jsx"; */

import Exp from "./Exp.jsx";

const DEFAULT_AVATARS = [
	"crystal_mouler.png",
	"fire_knight.png",
	"monk.png",
	"water_princess.png",
];

const MAX_AVATAR_UPLOAD_BYTES = 2 * 1024 * 1024;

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
	if (!profileId)
		return;
	try 
	{
		window.localStorage.setItem(`profile-avatar:${profileId}`, avatarUrl);
	} 
	catch 
	{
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

async function fetchProfileData({
	ignore,
	setProfile,
	setMatchHistory,
	setLoadError,
	setIsLoading,
}) {
	try {
		const [profileRes, matchHistory] = await Promise.all([
			fetch(
				apiUrl("/api/profile"),
				{
					credentials: "include",
					headers: {
						Accept: "application/json",
					},
				}
			),
			getGameResults(),
		]);

		if (!profileRes.ok) {
			throw new Error(
				`Profile request failed: ${profileRes.status}`
			);
		}

		const profileData = await profileRes.json();

		// console.log("PROFILE FROM LARAVEL:", profileData);

		if (!ignore()) {
			setProfile(profileData);
			setMatchHistory(matchHistory);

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

		// console.log("PROFILE UPDATE STATUS:", res.status);
		// console.log("PROFILE UPDATE RESPONSE:", data);

		if (!res.ok) {
			throw new Error(
				data?.message ||
				"Profile update failed"
			);
		}

		// 2. Upload a file or select an allowed preset.
		let avatarResult = null;

		if (avatar instanceof File) {
			avatarResult = await uploadAvatar(avatar);
		} else if (DEFAULT_AVATARS.includes(avatar)) {
			avatarResult = await selectPresetAvatar(avatar);
		}

		// 3. Update React state.
		setProfile((prev) => ({
			...prev,
			...(data?.profile ?? {}),
			avatar: avatarResult?.avatar ?? prev.avatar,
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

	if (files.length > 1)
	{
		setAvatarError("avatarSingleFileError");
		event.target.value = "";
		return;
	}

	const file = files[0];

	if (file.size > MAX_AVATAR_UPLOAD_BYTES)
	{
		setAvatarError("avatarTooLargeError");
		event.target.value = "";
		return;
	}

	setDraftAvatar(file);
}

async function enableTwoFactor() {
	const xsrfToken =
		getCookie("XSRF-TOKEN");

	const response = await fetch(
		apiUrl(
			"/user/two-factor-authentication"
		),
		{
			method: "POST",
			credentials: "include",

			headers: {
				Accept: "application/json",
				"X-XSRF-TOKEN": xsrfToken,
			},
		}
	);

	const data = await response
		.json()
		.catch(() => null);

	// console.log(
	// 	"ENABLE 2FA STATUS:",
	// 	response.status
	// );

	// console.log(
	// 	"ENABLE 2FA RESPONSE:",
	// 	data
	// );

	if (!response.ok) {
		throw new Error(
			data?.message ||
			"Unable to enable 2FA"
		);
	}
}

async function loadTwoFactorQr() {
	const response = await fetch(
		apiUrl(
			"/user/two-factor-qr-code"
		),
		{
			credentials: "include",

			headers: {
				Accept: "application/json",
			},
		}
	);

	if (!response.ok) {
		throw new Error(
			"Unable to load QR code"
		);
	}

	return response.json();
}


async function disableTwoFactor() {
    const xsrfToken =
        getCookie("XSRF-TOKEN");

    const response = await fetch(
        apiUrl(
            "/user/two-factor-authentication"
        ),
        {
            method: "DELETE",
            credentials: "include",

            headers: {
                Accept: "application/json",
                "X-XSRF-TOKEN": xsrfToken,
            },
        }
    );

    const data = await response
        .json()
        .catch(() => null);

    // console.log(
    //     "DISABLE 2FA STATUS:",
    //     response.status
    // );

    // console.log(
    //     "DISABLE 2FA RESPONSE:",
    //     data
    // );

    if (!response.ok) {
        throw new Error(
            data?.message ||
            `Unable to disable 2FA (${response.status})`
        );
    }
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

	const data = await response.json().catch(() => null);

	if (!response.ok) {
		console.error("AVATAR UPLOAD ERROR:", {
			status: response.status,
			data,
		});

		throw new Error(
			data?.errors?.avatar?.[0] ??
			data?.message ??
			`Avatar upload failed (${response.status})`
		);
	}

	return data;

	// return response.json();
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
				const url = apiUrl(`/images/avatars/${avatar}`);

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
	twoFactorEnabled,
	twoFactorQr,
	twoFactorCode,
	setTwoFactorCode,
	twoFactorError,
	twoFactorPassword,
	setTwoFactorPassword,
	handleTwoFactorToggle,
	handleConfirmTwoFactor,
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
					{/* 2FA */}
					<div className="mt-5 mb-6">
						<div className="flex items-center justify-between">
							<div>
								<p className="font-semibold text-white">
									Two-factor authentication
								</p>

								<p className="text-sm text-gray-400">
									Protect your account with an authenticator app
								</p>
							</div>

							
							<div className="mt-3">
								<label className="mb-1 block text-sm text-gray-300">
									Current password
								</label>
								<input
									type="password"
									value={twoFactorPassword}
									onChange={(event) =>
										setTwoFactorPassword(
											event.target.value
										)
									}
									placeholder="Enter your password"
									className="
										w-full
										rounded-lg
										border
										border-violet-500
										bg-indigo-950
										p-3
										text-white
									"
								 />
							</div>
							<button
								type="button"
								onClick={handleTwoFactorToggle}
								className={`
									relative inline-flex h-6 w-11
									items-center rounded-full transition
									${twoFactorEnabled
										? "bg-green-500"
										: "bg-gray-600"}
								`}
							>
								<span
									className={`
										inline-block h-4 w-4
										transform rounded-full
										bg-white transition
										${twoFactorEnabled
											? "translate-x-6"
											: "translate-x-1"}
									`}
								/>
							</button>
						</div>
						{twoFactorQr && (
							<div className="mt-4 rounded-lg border border-violet-500 p-4">
								<p className="mb-3 text-sm text-white">
									Scan this QR code with your authenticator app
								</p>

								<div
									className="mb-4 inline-block bg-white p-3"
									dangerouslySetInnerHTML={{
										__html: twoFactorQr.svg,
									}}
								/>
								<input
									type="text"
									inputMode="numeric"
									maxLength={6}
									value={twoFactorCode}
									onChange={(event) =>
										setTwoFactorCode(
											event.target.value.replace(/\D/g, "")
										)
									}
									placeholder="123456"
									className="
										w-full rounded-lg border
										border-violet-500 bg-indigo-900
										p-3 text-white
									"
								/>
								<button
									type="button"
									onClick={handleConfirmTwoFactor}
									className="
										mt-3 rounded-lg bg-violet-600
										px-4 py-2 font-semibold text-white
										hover:bg-violet-500
									"
								>
									Confirm 2FA
								</button>
							</div>
						)}
						{twoFactorError && (
							<p className="mt-2 text-sm text-red-400">
								{twoFactorError}
							</p>
						)}
					</div>
					<p className="EditFieldLabel">
						{currentTranslations.chooseAvatarLabel}
					</p>

					{renderAvatarGrid({
						draftAvatar,
						setDraftAvatar,
					})}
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

function renderMatchHistory(matchHistory, currentTranslations) {
	return (
		<MatchHistory
			matches={matchHistory}
			currentTranslations={currentTranslations}
			initialOpen={true}
			showToggle={false}
		/>
	);
}

function renderMatchDebugPanel({
	lastMatchJson,
	cachedMatchHistoryJson,
	backendMatchHistoryJson,
	debugError,
	onRefresh,
}) {
	return (
		<section className="DebugPanel">
			<div className="DebugPanelHeader">
				<h2 className="SectionTitle">Match debug</h2>
				<button
					type="button"
					className="MatchHistoryToggle"
					onClick={onRefresh}
				>
					Refresh debug
				</button>
			</div>

			<p className="DebugPanelHint">
				Runtime match data is stored in localStorage. The static
				LastMatch.json file is only a seed file and will not be rewritten by
				the browser at runtime.
			</p>

			{debugError && (
				<p className="StatusMessage ErrorMessage">{debugError}</p>
			)}

			<div className="DebugPanelGrid">
				<div className="DebugCard">
					<h3 className="DebugCardTitle">Last match (runtime)</h3>
					<pre className="DebugCode">{lastMatchJson}</pre>
				</div>

				<div className="DebugCard">
					<h3 className="DebugCardTitle">Cached history (runtime)</h3>
					<pre className="DebugCode">{cachedMatchHistoryJson}</pre>
				</div>

				<div className="DebugCard">
					<h3 className="DebugCardTitle">Backend history payload</h3>
					<pre className="DebugCode">{backendMatchHistoryJson}</pre>
				</div>
			</div>
		</section>
	);
}

function getAvatarUrl(avatar) {
	if (!avatar) {
		return apiUrl("/images/avatars/crystal_mouler.png");
	}

	if (avatar.startsWith("avatars/")) {
		return apiUrl(`/storage/${avatar}`);
	}

	return apiUrl(`/images/avatars/${avatar}`);
}

function renderProfileContent({
	isLoading,
	loadError,
	profile,
	matchHistory,
	currentTranslations,
	isEditing,
	setIsEditing,
	Exp,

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
	lastMatchJson,
	cachedMatchHistoryJson,
	backendMatchHistoryJson,
/* 	debugError,
	onRefreshDebug, */

	twoFactorEnabled,
	twoFactorQr,
	twoFactorCode,
	setTwoFactorCode,
	twoFactorError,

	twoFactorPassword,
	setTwoFactorPassword,

	handleTwoFactorToggle,
	handleConfirmTwoFactor,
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
			<Exp />
		{renderMatchHistory(
			matchHistory,
			currentTranslations
		)}
		{/* renderMatchDebugPanel({
			lastMatchJson,
			cachedMatchHistoryJson,
			backendMatchHistoryJson,
			debugError,
			onRefresh: onRefreshDebug,
		})} */}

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
				twoFactorEnabled,
				twoFactorQr,
				twoFactorCode,
				setTwoFactorCode,
				twoFactorError,
				handleTwoFactorToggle,
				handleConfirmTwoFactor,
				twoFactorPassword,
				setTwoFactorPassword,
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
	const [lastMatchJson, setLastMatchJson] = useState("{}");
	const [cachedMatchHistoryJson, setCachedMatchHistoryJson] = useState("[]");
	const [backendMatchHistoryJson, setBackendMatchHistoryJson] = useState("[]");
	const [debugError, setDebugError] = useState("");

	async function refreshDebugData() {
		setLastMatchJson(getLastMatchJson() ?? "{}");
		setCachedMatchHistoryJson(getStoredMatchHistoryJson());

		try {
			const snapshot = await fetchMatchHistorySnapshot();
			setBackendMatchHistoryJson(
				JSON.stringify(snapshot.payload, null, 2),
			);
			setDebugError("");
		} catch (error) {
			setBackendMatchHistoryJson("[]");
			setDebugError(
				error instanceof Error
					? error.message
					: "Unable to load backend match history",
			);
		}
	}
	
	const [twoFactorPassword, setTwoFactorPassword] = useState("");

	const [twoFactorEnabled, setTwoFactorEnabled] =
		useState(false);

	const [twoFactorQr, setTwoFactorQr] =
		useState(null);

	const [twoFactorCode, setTwoFactorCode] =
		useState("");

	const [twoFactorError, setTwoFactorError] =
		useState(null);


	async function confirmCurrentPassword() {
		const xsrfToken =
			getCookie("XSRF-TOKEN");

		const response = await fetch(
			apiUrl("/user/confirm-password"),
			{
				method: "POST",
				credentials: "include",

				headers: {
					"Content-Type": "application/json",
					Accept: "application/json",
					"X-XSRF-TOKEN": xsrfToken,
				},

				body: JSON.stringify({
					password: twoFactorPassword,
				}),
			}
		);

		const data = await response
			.json()
			.catch(() => null);

		if (!response.ok) {
			throw new Error(
				data?.message ||
				"Password confirmation failed"
			);
		}

		return true;
	}

	async function handleTwoFactorToggle() {
		try {
			setTwoFactorError(null);

			if (!twoFactorPassword) {
				throw new Error("Please enter your current password");
			}

			// Confirm password for both enable and disable
			await confirmCurrentPassword();

			if (twoFactorEnabled) {
				await disableTwoFactor();

				setTwoFactorEnabled(false);
				setTwoFactorQr(null);
				setTwoFactorCode("");
				setTwoFactorPassword("");

				return;
			}

			await enableTwoFactor();

			const qrData = await loadTwoFactorQr();

			setTwoFactorQr(qrData);

		} catch (error) {
			console.error("2FA ERROR:", error);

			setTwoFactorError(
				error.message
			);
		}
	}


	async function handleConfirmTwoFactor() {
		try {
			setTwoFactorError(null);

			const xsrfToken =
				getCookie("XSRF-TOKEN");

			const response = await fetch(
				apiUrl(
					"/user/confirmed-two-factor-authentication"
				),
				{
					method: "POST",
					credentials: "include",

					headers: {
						"Content-Type":
							"application/json",

						Accept:
							"application/json",

						"X-XSRF-TOKEN":
							xsrfToken,
					},

					body: JSON.stringify({
						code: twoFactorCode,
					}),
				}
			);

			const data =
				await response
					.json()
					.catch(() => null);

			if (!response.ok) {
				throw new Error(
					data?.message ||
					"Invalid authentication code"
				);
			}

			setTwoFactorEnabled(true);
			setTwoFactorQr(null);
			setTwoFactorCode("");

		} catch (error) {
			console.error(
				"2FA CONFIRM ERROR:",
				error
			);

			setTwoFactorError(
				error.message
			);
		}
	}

	// your useEffects...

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
		setDraftName(
			profile.name ?? ""
		);
		setDraftUsername(
			profile.username ?? ""
		);
		setDraftBio(
			profile.bio ?? ""
		);
		setDraftAvatar(
			profile.avatar ?? null
		);
		setTwoFactorEnabled(
			profile.two_factor_enabled ?? false
		);
	}
}, [profile]);

	useEffect(() => {
		return subscribeToMatchHistory((matches) => {
			setMatchHistory(Array.isArray(matches) ? matches : []);
			setCachedMatchHistoryJson(getStoredMatchHistoryJson());
			void refreshDebugData();
		});
	}, []);

	useEffect(() => {
		return subscribeToLastMatch(() => {
			setLastMatchJson(getLastMatchJson() ?? "{}");
		});
	}, []);

	useEffect(() => {
		void refreshDebugData();
	}, []);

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

			Exp,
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
			lastMatchJson,
			cachedMatchHistoryJson,
			backendMatchHistoryJson,
			/* debugError,
			onRefreshDebug: refreshDebugData, */

			twoFactorEnabled,
			twoFactorQr,
			twoFactorCode,
			setTwoFactorCode,
			twoFactorError,

			twoFactorPassword,
			setTwoFactorPassword,

			handleTwoFactorToggle,
			handleConfirmTwoFactor,
			})}
		</PageBackground>
	);
}
