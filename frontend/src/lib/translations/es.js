export default {
	/* header */
	navHome: "Inicio",
	navRegister: "Registrarse",
	navAbout: "Acerca de",
	navTesting: "Pruebas",
	navPlay: "Jugar",
	navLeaderboard: "Tabla de clasificación",
	/* login start */
	navLogin: "Iniciar sesión",
	navProfile: "Perfil",
	navLogout: "Cerrar sesión",
	currentRoute: "Ruta actual:",
	languageButtonLabel: "Idiomas",
	/* header end */

	/* home */
	toolsButton: "Herramientas que usamos",
	toolsButtonOpen: "Ocultar herramientas",
	/* home end */

	/* register */
	registerTitle: "Sube al Ruedo",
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
	errorUsernameMinLength: "El usuario debe tener al menos 3 caracteres",
	errorUsernameMaxLength: "El usuario debe tener como máximo 12 caracteres",
	errorUsernameChars: "El usuario solo puede contener letras, números, _ y -",
	errorPasswordMaxLength: "La contraseña debe tener como máximo 48 caracteres",
	errorEmailMaxLength: "El correo debe tener como máximo 48 caracteres",
	errorPasswordChars: "La contraseña solo puede contener letras, números y @ , . - ? ¿ =",
	errorPasswordSpaces: "La contraseña no puede contener espacios",
	errorPasswordCase: "La contraseña necesita mayúsculas y minúsculas",
	errorPasswordDigit: "La contraseña necesita al menos un número",
	errorPasswordSpecial: "La contraseña necesita al menos uno de @ , . - ? ¿ =",
	registerSuccess: "¡Cuenta creada correctamente!",
	registerFailed: "No se pudo crear la cuenta. Intenta de nuevo.",
	termsTitle: "Términos del servicio",
	termsText:
		"Al crear una cuenta, aceptas usar este servicio de manera responsable y respetar sus reglas.",
	termsButton: "Leer y aceptar los términos del servicio",
	termsAccept: "Aceptar",
	termsRefuse: "Rechazar",
	termsAccepted: "Términos del servicio aceptados.",
	termsRequired: "Debes aceptar los términos del servicio para registrarte.",
	/* register end */

	/* login */
	loginTitle: "Inicia sesión en tu cuenta",
	emailLabel: "Correo electrónico",
	passwordLabel: "Contraseña",
	loginButton: "Iniciar sesión",
	loginFailed: "No se pudo iniciar sesión. Intenta de nuevo.",
	loginOrContinue: "o",
	githubLoginButton: "Continuar con GitHub",
	noAccountText: "¿No tienes una cuenta?",
	signupLink: "Crea una",

	/* profile */
	profileLoading: "Cargando perfil...",
	profileLoadFailed: "No se pudo cargar tu perfil.",
	wins: "Victorias",
	losses: "Derrotas",
	matchHistoryTitle: "Historial de partidas",
	checkMatchHistory: "Ver historial de partidas",
	hideMatchHistory: "Ocultar historial de partidas",
	matchHistoryDate: "Fecha",
	matchHistoryMode: "Modo",
	matchHistoryMap: "Mapa",
	matchHistoryDuration: "Duración",
	matchHistoryResult: "Resultado",
	noMatches: "Aún no hay partidas jugadas.",
	win: "Victoria",
	loss: "Derrota",
	vs: "vs",
	avatarSingleFileError: "Elige solo una imagen.",
	avatarTooLargeError: "La imagen debe pesar 3MB o menos.",
	/* profile end */
	backendChecking: "comprobando la conexión con el backend...",
	backendFailed: "la conexión con el backend falló",

	/* Leaderboard */
	leaderboard: {
		title: "Tabla de clasificación",
		sortBy: "Ordenar por",
		rank: "Rango",
		player: "Jugador",
		wins: "Victorias",
		losses: "Derrotas",
		matches: "Partidas",
		kills: "Bajas",
	},
	/* Leaderboard end */

	/* testing page */
	heroTitle: "Llega a la arena",
	heroSubtitle:
		"Enfrenta a tus rivales, afina tus reflejos y domina la tabla de clasificación.",
	heroButton: "Jugar ahora",
	rosterTitle: "Luchadores destacados",
	fighters: [
		{
			name: "Crystal Mauler",
			imageUrl:
				"https://plus.unsplash.com/premium_vector-1720283428988-0ed5c69f9412?q=80&w=880&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
			description: "Un luchador .",
		},
		{
			name: "Fire Knight",
			imageUrl:
				"https://images.unsplash.com/photo-1529778873920-4da4926a72c2?auto=format&fit=crop&w=800&q=80",
			description: "Controla el ritmo del combate con presión constante.",
		},
		{
			name: "Water Priestess",
			imageUrl:
				"https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=800&q=80",
			description:
				"Especialista defensivo que castiga la sobreextensión.",
		},
		{
			name: "Ground Monk",
			imageUrl:
				"https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=800&q=80",
			description:
				"Un peleador resistente diseñado para aguantar y contraatacar.",
		},
		{
			name: "Leaf Ranger",
			imageUrl:
				"https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=800&q=80",
			description:
				"Un luchador ágil que utiliza el poder de la naturaleza para superar a sus oponentes.",
		},
		{
			name: "Metal Blade",
			imageUrl:
				"https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=800&q=80",
			description:
				"Un luchador ligero con alta movilidad y resistencia.",
		}
	],
	ctaTitle: "¿Listo para empezar?",
	ctaButton: "Crear cuenta",
	/* testing page end */

	/* features */
	featuresTitle: "Hecho en",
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
		{
			title: "Soporte de TypeScript",
			text: "El proyecto se beneficia de TypeScript para la seguridad de tipos y una mejor experiencia de desarrollo.",
		},
		{
			title: "Phaser",
			text: "El motor de juego utilizado para crear experiencias de juego interactivas y dinámicas.",
		}
	],
	/* features end */

	/* friends */
	friendsTitle: "Amigos",
	noFriends: "Todavía no tienes amigos.",
	friendsEmpty: "Poco amigable aun...",
	friendStatus: { online: "En línea", ingame: "En juego", offline: "Desconectado" },
	friendAddPlaceholder: "Agrega un amigo por nombre de usuario",
	friendAddButton: "Agregar",
	friendAddFailed: "No se pudo agregar a ese amigo. Intenta de nuevo.",
	/* friends end */

	/* notifications */
	notificationsTitle: "Alertas",
	notificationsEmpty: "Sin notificaciones",
	notificationLabels: {
		friendRequest: "te envió una solicitud de amistad",
		accept: "Aceptar",
		decline: "Rechazar",
		dismiss: "Descartar",
	},
	/* notifications end */

	/* Footer*/
	school: "42 Madrid Fundación Telefónica",
	footerTagline: "Elementals",
	footerNavLabel: "Navegación del pie de página",
	footerRights: "Todos los derechos reservados.",
	navHome: "Inicio",
	navLeaderboard: "Tabla de clasificación",
	navPrivacy: "Política de privacidad",
	navTerms: "Términos de servicio",
	/*Footer ends*/
	policyTitle: "FT Transcendence - Elemental: Política de privacidad",
	policyUpdated: "Última actualización: 2026-10-28",
	policySections: [
		{
			title: "1. Datos que recopilamos",
			text: "Recopilamos tu nombre de usuario, correo electrónico, avatar y estadísticas del juego, incluidas partidas, victorias y derrotas.",
		},
		{
			title: "2. Cómo usamos tus datos",
			text: "Usamos tus datos para ofrecer autenticación, emparejamiento, clasificaciones y funciones del juego.",
		},
		{
			title: "3. Compartición de datos",
			text: "No vendemos ni compartimos tus datos personales con terceros.",
		},
		{
			title: "4. Cookies",
			text: "Solo usamos cookies esenciales para gestionar las sesiones.",
		},
		{
			title: "5. Tus derechos",
			text: "Puedes solicitar acceso, rectificación o eliminación de tus datos en cualquier momento.",
		},
		{
			title: "6. Contacto",
			text: "Si tienes preguntas sobre privacidad, escribe a contact@your-email.com.",
		},
	],
};
