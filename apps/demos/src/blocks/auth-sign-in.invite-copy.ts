import type { AuthInvitation } from './auth-sign-in-accept-invite-card.vue'

export const INVITE_COPY = {
  en: {
    title: ({ organization }: AuthInvitation) => `Join ${organization} on Azion`,
    description: ({ inviter, email, organization, role }: AuthInvitation) =>
      `${inviter} invited ${email} to the ${organization} account as ${role}.`,
    expired: ({ inviter, email }: AuthInvitation) =>
      `This invitation expired. Ask ${inviter} to send a new one to ${email}, then open the new link.`,
    form: 'Accept the invitation',
    legend: 'Your account',
    email: 'Email',
    emailDescription: 'The invitation was sent to this address. You sign in with it.',
    name: 'Full name',
    nameRequired: 'Enter your full name.',
    password: 'Password',
    passwordPlaceholder: 'Create a password',
    passwordRequired: 'Enter a password.',
    weakPassword: 'Password does not meet requirements.',
    accept: 'Accept invitation',
    retry: 'Retry',
    returnToSignIn: 'Return to sign in',
    haveAccount: 'Already have an account?',
    signIn: 'Sign in'
  },
  'pt-BR': {
    title: ({ organization }: AuthInvitation) => `Junte-se à conta ${organization} na Azion`,
    description: ({ inviter, email, organization, role }: AuthInvitation) =>
      `${inviter} convidou ${email} para a conta ${organization} como ${role}.`,
    expired: ({ inviter, email }: AuthInvitation) =>
      `Este convite expirou. Peça para ${inviter} enviar um novo para ${email} e abra o novo link.`,
    form: 'Aceitar o convite',
    legend: 'Sua conta',
    email: 'E-mail',
    emailDescription: 'O convite foi enviado para este endereço. Você entra com ele.',
    name: 'Nome completo',
    nameRequired: 'Digite seu nome completo.',
    password: 'Senha',
    passwordPlaceholder: 'Crie uma senha',
    passwordRequired: 'Digite uma senha.',
    weakPassword: 'A senha não atende aos requisitos.',
    accept: 'Aceitar convite',
    retry: 'Tentar de novo',
    returnToSignIn: 'Voltar para o login',
    haveAccount: 'Já tem uma conta?',
    signIn: 'Entrar'
  },
  es: {
    title: ({ organization }: AuthInvitation) => `Únete a ${organization} en Azion`,
    description: ({ inviter, email, organization, role }: AuthInvitation) =>
      `${inviter} invitó a ${email} a la cuenta ${organization} como ${role}.`,
    expired: ({ inviter, email }: AuthInvitation) =>
      `Esta invitación caducó. Pide a ${inviter} que envíe una nueva a ${email} y abre el nuevo enlace.`,
    form: 'Aceptar la invitación',
    legend: 'Tu cuenta',
    email: 'Correo electrónico',
    emailDescription: 'La invitación se envió a esta dirección. Inicias sesión con ella.',
    name: 'Nombre completo',
    nameRequired: 'Ingresa tu nombre completo.',
    password: 'Contraseña',
    passwordPlaceholder: 'Crea una contraseña',
    passwordRequired: 'Ingresa una contraseña.',
    weakPassword: 'La contraseña no cumple los requisitos.',
    accept: 'Aceptar invitación',
    retry: 'Reintentar',
    returnToSignIn: 'Volver a iniciar sesión',
    haveAccount: '¿Ya tienes una cuenta?',
    signIn: 'Iniciar sesión'
  }
}

export type InviteCopy = (typeof INVITE_COPY)['en']

export const resolveInviteCopy = (tag: string): InviteCopy => {
  const language = tag.split('-')[0]
  return (
    INVITE_COPY[tag as keyof typeof INVITE_COPY] ??
    INVITE_COPY[language as keyof typeof INVITE_COPY] ??
    INVITE_COPY.en
  )
}
