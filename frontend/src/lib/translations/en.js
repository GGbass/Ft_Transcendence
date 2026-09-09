export default {
  /* header */
  navHome: "Home",
  navRegister: "Register",
  navAbout: "About",
  navTesting: "Testing",
  navPlay: "Play",
  /* login start */
  navLogin: "Login",
  currentRoute: "Current route:",
  languageButtonLabel: "Languages",
  /* header end */

  /* Home */
  toolsButton: "Tools we used",
  toolsButtonOpen: "Hide tools we used",
  /* Home end */

  /* register */
  registerTitle: "Create your account",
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
  registerSuccess: "Account created successfully!",
  registerFailed: "Could not create the account. Please try again.",
  /* register end */

  /* login */
  loginTitle: "Log in to your account",
  emailLabel: "Email",
  passwordLabel: "Password",
  loginButton: "Log in",
  loginFailed: "Could not log in. Please try again.",
  noAccountText: "Don't have an account?",
  signupLink: "Create one",

  backendTitle: "Backend connection test",
  backendChecking: "checking backend connection...",
  backendFailed: "backend connection failed",

  /* testing page */
  heroTitle: "Rise to the Arena",
  heroSubtitle:
    "Face rivals, sharpen your reflexes, and dominate the leaderboard.",
  heroButton: "Play now",
  rosterTitle: "Featured fighters",
  fighters: [
    {
      name: "Astra",
      imageUrl: "https://images.unsplash.com/photo-1543132220-3ec99c593e63?auto=format&fit=crop&w=800&q=80",
      description: "A lightning-fast duelist with a precise burst attack.",
    },
    {
      name: "Vortex",
      imageUrl: "https://images.unsplash.com/photo-1529778873920-4da4926a72c2?auto=format&fit=crop&w=800&q=80",
      description: "Controls the pace of battle with rotating pressure.",
    },
    {
      name: "Nyx",
      imageUrl: "https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=800&q=80",
      description: "A defensive specialist who punishes overcommitment.",
    },
    {
      name: "Rook",
      imageUrl: "https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=800&q=80",
      description: "A tanky bruiser built to absorb punishment and strike back.",
    },
  ],
  featuresTitle: "Why players love it",
  ctaTitle: "Ready to begin?",
  ctaButton: "Create account",
  /* testing page end */

  /* home features */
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
  ],
  /* home features end */
};
