export default {
	/* header */
	navHome: "Home",
	navRegister: "Register",
	navAbout: "About",
	navTesting: "Testing",
	navPlay: "Play",
	navLeaderboard: "Leaderboard",
	/* login start */
	navLogin: "Login",
	navProfile: "Profile",
	navLogout: "Logout",
	currentRoute: "Current route:",
	languageButtonLabel: "Languages",
	/* header end */

	/* Home */
	toolsButton: "Tools we used",
	toolsButtonOpen: "Hide tools we used",
	/* Home end */

	/* register */
	registerTitle: "Ascend the Arena",
	registerDescription:
		"This is your register page route. Add your signup form here.",
	registerUsernameLabel: "Enter your username",
	registerEmailLabel: "Enter your email",
	registerPasswordLabel: "Enter your password",
	registerRepeatPasswordLabel: "Repeat your password",
	registerButtonLabel: "Register",
	registerButtonLoading: "Creating account...",
	errorRequired: "This field is required",
	errorEmailInvalid: "Enter a valid email address",
	errorPasswordMinLength: "Password must be at least 8 characters",
	errorPasswordMismatch: "Passwords do not match",
	errorUsernameMinLength: "Username must be at least 3 characters",
	errorUsernameMaxLength: "Username must be at most 12 characters",
	errorUsernameChars: "Username can only contain letters, numbers, _ and -",
	errorPasswordMaxLength: "Password must be at most 48 characters",
	errorEmailMaxLength: "Email must be at most 48 characters",
	errorPasswordChars: "Password can only contain letters, numbers and @ , . - ? ¿ =",
	errorPasswordSpaces: "Password cannot contain spaces",
	errorPasswordCase: "Password needs uppercase and lowercase letters",
	errorPasswordDigit: "Password needs at least one number",
	errorPasswordSpecial: "Password needs at least one of @ , . - ? ¿ =",
	registerSuccess: "Account created successfully!",
	registerFailed: "Could not create the account. Please try again.",
	termsTitle: "Terms of Service",
	termsText:
		"By creating an account, you agree to use this service responsibly and follow its rules.",
	termsButton: "Read and accept the Terms of Service",
	termsAccept: "Accept",
	termsRefuse: "Refuse",
	termsAccepted: "Terms of Service accepted.",
	termsRequired: "You must accept the Terms of Service to register.",
	/* register end */

	/* login */
	loginTitle: "Log in to your account",
	emailLabel: "Email",
	passwordLabel: "Password",
	loginButton: "Log in",
	loginFailed: "Could not log in. Please try again.",
	loginOrContinue: "or",
	githubLoginButton: "Continue with GitHub",
	noAccountText: "Don't have an account?",
	signupLink: "Create one",

	/* profile */
	profileLoading: "Loading profile...",
	profileLoadFailed: "Could not load your profile.",
	wins: "Wins",
	losses: "Losses",
	matchHistoryTitle: "Match history",
	checkMatchHistory: "Check match history",
	hideMatchHistory: "Hide match history",
	matchHistoryDate: "Date",
	matchHistoryMode: "Mode",
	matchHistoryMap: "Map",
	matchHistoryDuration: "Duration",
	matchHistoryResult: "Result",
	noMatches: "No matches played yet.",
	win: "Win",
	loss: "Loss",
	vs: "vs",
	avatarSingleFileError: "Choose only one picture.",
	avatarTooLargeError: "Picture must be 3MB or smaller.",
	/* profile end */
	backendChecking: "checking backend connection...",
	backendFailed: "backend connection failed",

	/* Leaderboard */
	leaderboard: {
		title: "Leaderboard",
		sortBy: "Sort by",
		rank: "Rank",
		player: "Player",
		wins: "Wins",
		losses: "Losses",
		matches: "Matches",
		kills: "Kills",
	},
	/* Leaderboard end */

	/* testing page */
	heroTitle: "Rise to the Arena",
	heroSubtitle:
		"Face rivals, sharpen your reflexes, and dominate the leaderboard.",
	heroButton: "Play now",
	rosterTitle: "Featured fighters",

	fighters: [
		{
			name: "Crystal Mauler",
			imageUrl:
				"https://plus.unsplash.com/premium_vector-1720283428988-0ed5c69f9412?q=80&w=880&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
			description: "A powerful melee fighter with high damage output.",
		},
		{
			name: "Fire Knight",
			imageUrl:
				"https://images.unsplash.com/photo-1529778873920-4da4926a72c2?auto=format&fit=crop&w=800&q=80",
			description:
				"Controls the pace of battle with constant pressure using fire attacks.",
		},
		{
			name: "Water Priestess",
			imageUrl:
				"https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=800&q=80",
			description: "A Magical ranged fighter using water element.",
		},
		{
			name: "Ground Monk",
			imageUrl:
				"https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=800&q=80",
			description:
				"A tanky fighter designed to absorb punishment and counterattack.",
		},
		{
			name: "Leaf Ranger",
			imageUrl:
				"https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=800&q=80",
			description:
				"A nimble fighter who uses the power of nature to outmaneuver opponents.",
		},
		{
			name: "Metal Blade",
			imageUrl:
				"https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=800&q=80",
			description:
				"A lightly  fighter with high movility and resilience.",
		},
	],
	ctaTitle: "Ready to begin?",
	ctaButton: "Create account",
	/* testing page end */

	/* home features */
	featuresTitle: "Technologies",
	features: [
		{
			title: "Laravel route",
			text: "The controller sends data into the view and keeps the page logic organized.",
		},
		{
			title: "React component",
			text: "This part of the page is now rendered by React instead of Blade.",
		},
		{
			title: "Tailwind styling",
			text: "The layout stays clean and fast using utility classes directly in the markup.",
		},
		{
			title: "MySQL database",
			text: "Data is stored and managed efficiently using a MySQL database.",
		},
		{
			title: "TypeScript support",
			text: "The project benefits from TypeScript for type safety and better developer experience.",
		},
		{
			title: "Phaser",
			text: "The game engine used for creating interactive and dynamic gameplay experiences.",
		}
	],
	/* home features end */

	/* friends */
	friendsTitle: "Friends",
	noFriends: "No friends yet.",
	friendsEmpty: "No friends yet",
	friendStatus: { online: "Online", ingame: "In game", offline: "Offline" },
	friendAddPlaceholder: "Add a friend by username",
	friendAddButton: "Add",
	friendAddFailed: "Could not add that friend. Please try again.",
	/* friends end */
	notificationsTitle: "Alerts",
	notificationsEmpty: "No notifications",
	notificationLabels: {
		friendRequest: "sent you a friend request",
		accept: "Accept",
		decline: "Decline",
		dismiss: "Dismiss",
	},
	/* Footer*/
	school: "42 School",
	footerTagline: "Elementals",
	footerNavLabel: "Footer navigation",
	footerRights: "All rights reserved.",
	navHome: "Home",
	navLeaderboard: "Leaderboard",
	navPrivacy: "Privacy Policy",
	navTerms: "Terms of Service",
	/*Footer ends*/
	policyTitle: "FT Transcendence - Elemental: Privacy Policy",
	policyUpdated: "Last updated: 2026-10-28",
	policySections: [
		{
			title: "1. Data We Collect",
			text: "We collect your username, email address, avatar, and in-game statistics, including matches, wins, and losses.",
		},
		{
			title: "2. How We Use Your Data",
			text: "We use your data to provide authentication, matchmaking, leaderboards, and game features.",
		},
		{
			title: "3. Data Sharing",
			text: "We do not sell or share your personal data with third parties.",
		},
		{
			title: "4. Cookies",
			text: "We use only essential cookies for session management.",
		},
		{
			title: "5. Your Rights",
			text: "You can request access to, correction of, or deletion of your data at any time.",
		},
		{
			title: "6. Contact",
			text: "For privacy questions, contact contact@your-email.com.",
		},
	],
};
