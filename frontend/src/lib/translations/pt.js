export default {
  /* header */
  navHome: "Início",
  navRegister: "Registrar-se",
  navAbout: "Sobre",
  navTesting: "Testes",
  navPlay: "Jogar",
  /* login start */
  navLogin: "Entrar",
  currentRoute: "Rota atual:",
  languageButtonLabel: "Idiomas",
  /* header end */

  /* home */
  toolsButton: "Ferramentas que usamos",
  toolsButtonOpen: "Ocultar ferramentas",
  /* home end */

  /* register */
  toolsButton: "Ferramentas que usamos",
  toolsButtonOpen: "Ocultar ferramentas",
  registerTitle: "Crie sua conta",
  registerDescription:
    "Esta e a sua rota de cadastro. Adicione aqui seu formulario de cadastro.",
  registerUsernameLabel: "Digite seu nome de usuário",
  registerEmailLabel: "Digite seu email",
  registerPasswordLabel: "Digite sua senha",
  registerRepeatPasswordLabel: "Repita sua senha",
  registerButtonLabel: "Registrar",
  registerButtonLoading: "Criando conta...",
  errorRequired: "Este campo é obrigatório",
  errorEmailInvalid: "Digite um email válido",
  errorPasswordMinLength: "A senha deve ter pelo menos 8 caracteres",
  errorPasswordMismatch: "As senhas não coincidem",
  registerSuccess: "Conta criada com sucesso!",
  registerFailed: "Não foi possível criar a conta. Tente novamente.",
  /* register end */

  /* login */
  loginTitle: "Entre na sua conta",
  emailLabel: "Email",
  passwordLabel: "Senha",
  loginButton: "Entrar",
  loginFailed: "Não foi possível entrar. Tente novamente.",
  noAccountText: "Não tem uma conta?",
  signupLink: "Crie uma",

  backendTitle: "Teste de conexão com o backend",
  backendChecking: "verificando a conexão com o backend...",
  backendFailed: "a conexão com o backend falhou",
  /* testing page */
  heroTitle: "Entre na arena",
  heroSubtitle:
    "Enfrente rivais, aperfeiçoe seus reflexos e domine a tabela de classificação.",
  heroButton: "Jogar agora",
  rosterTitle: "Lutadores em destaque",
  fighters: [
    {
      name: "Astra",
      imageUrl: "https://images.unsplash.com/photo-1543132220-3ec99c593e63?auto=format&fit=crop&w=800&q=80",
      description: "Um duelista extremamente rápido com ataque explosivo preciso.",
    },
    {
      name: "Vortex",
      imageUrl: "https://images.unsplash.com/photo-1529778873920-4da4926a72c2?auto=format&fit=crop&w=800&q=80",
      description: "Controla o ritmo da luta com pressão constante.",
    },
    {
      name: "Nyx",
      imageUrl: "https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=800&q=80",
      description: "Especialista em defesa que pune excesso de agressão.",
    },
    {
      name: "Rook",
      imageUrl: "https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=800&q=80",
      description: "Um brigador resistente, feito para absorver dano e reagir.",
    },
  ],
  featuresTitle: "Por que os jogadores amam",
  ctaTitle: "Pronto para começar?",
  ctaButton: "Criar conta",
  /* testing page end */

  /* home features */
  features: [
    {
      title: "Rota do Laravel",
      text: "O controlador envia dados para a visualização e mantém a lógica da página organizada.",
    },
    {
      title: "Componente React",
      text: "Essa parte da página agora é renderizada por React em vez de Blade.",
    },
    {
      title: "Estilos com Tailwind",
      text: "O layout permanece limpo e rápido usando classes utilitárias diretamente na marcação.",
    },
    {
      title: "Banco de dados MySQL",
      text: "Os dados são armazenados e gerenciados com eficiência usando um banco de dados MySQL.",
    },
  ],
  /* home features end */
};
