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
