export default {
  /* header */
  navHome: "Inicio",
  navRegister: "Registrarse",
  navAbout: "Acerca de",
  navTesting: "Pruebas",
  navPlay: "Jugar",
  /* login start */
  navLogin: "Iniciar sesión",
  currentRoute: "Ruta actual:",
  languageButtonLabel: "Idiomas",
  /* header end */

  /* home */
  toolsButton: "Herramientas que usamos",
  toolsButtonOpen: "Ocultar herramientas",
  /* home end */

  /* register */
  registerTitle: "Crea tu cuenta",
  registerDescription:
    "Esta es tu ruta de registro. Agrega aqui tu formulario de registro.",
  registerUsernameLabel: "Ingresa tu nombre de usuario",
  registerEmailLabel: "Ingresa tu correo electrónico",
  registerPasswordLabel: "Ingresa tu contraseña",
  registerRepeatPasswordLabel: "Repite tu contraseña",
  registerButtonLabel: "Registrarse",
  registerButtonLoading: "Creando cuenta...",
  errorRequired: "Este campo es obligatorio",
  errorEmailInvalid: "Ingresa un correo electrónico válido",
  errorPasswordMinLength: "La contraseña debe tener al menos 8 caracteres",
  errorPasswordMismatch: "Las contraseñas no coinciden",
  registerSuccess: "¡Cuenta creada correctamente!",
  registerFailed: "No se pudo crear la cuenta. Intenta de nuevo.",
  /* register end */

  /* login */
  loginTitle: "Inicia sesión en tu cuenta",
  emailLabel: "Correo electrónico",
  passwordLabel: "Contraseña",
  loginButton: "Iniciar sesión",
  loginFailed: "No se pudo iniciar sesión. Intenta de nuevo.",
  noAccountText: "¿No tienes una cuenta?",
  signupLink: "Crea una",

  backendTitle: "Prueba de conexión con el backend",
  backendChecking: "comprobando la conexión con el backend...",
  backendFailed: "la conexión con el backend falló",
  /* testing page */
  heroTitle: "Llega a la arena",
  heroSubtitle:
    "Enfrenta a tus rivales, afina tus reflejos y domina la tabla de clasificación.",
  heroButton: "Jugar ahora",
  rosterTitle: "Luchadores destacados",
  fighters: [
    {
      name: "Astra",
      imageUrl: "https://images.unsplash.com/photo-1543132220-3ec99c593e63?auto=format&fit=crop&w=800&q=80",
      description: "Un duelista ultra rápido con un ataque explosivo preciso.",
    },
    {
      name: "Vortex",
      imageUrl: "https://images.unsplash.com/photo-1529778873920-4da4926a72c2?auto=format&fit=crop&w=800&q=80",
      description: "Controla el ritmo del combate con presión constante.",
    },
    {
      name: "Nyx",
      imageUrl: "https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=800&q=80",
      description: "Especialista defensivo que castiga la sobreextensión.",
    },
    {
      name: "Rook",
      imageUrl: "https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=800&q=80",
      description: "Un peleador resistente diseñado para aguantar y contraatacar.",
    },
  ],
  featuresTitle: "Por qué les gusta",
  ctaTitle: "¿Listo para empezar?",
  ctaButton: "Crear cuenta",
  /* testing page end */

  /* features */
  features: [
    {
      title: "Ruta de Laravel",
      text: "El controlador envía datos a la vista y mantiene la lógica de la página organizada.",
    },
    {
      title: "Componente de React",
      text: "Esta parte de la página ahora se renderiza con React en lugar de Blade.",
    },
    {
      title: "Estilos con Tailwind",
      text: "El diseño se mantiene limpio y rápido usando clases utilitarias directamente en el marcado.",
    },
    {
      title: "Base de datos MySQL",
      text: "Los datos se almacenan y gestionan de manera eficiente con una base de datos MySQL.",
    },
  ],
  /* features end */
};
