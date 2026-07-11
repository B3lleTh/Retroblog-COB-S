const { Resend } = require('resend')
const resend = new Resend(process.env.RESEND_API_KEY)

const sendVerificationEmail = async (email, name, code) => {
  if (process.env.NODE_ENV === 'development') {
    console.log(`[DEV] Código OTP para ${email}: ${code}`)
    return { id: 'dev-mode-skip' }
  }

  const { data, error } = await resend.emails.send({
    from: 'onboarding@resend.dev',
    to: email,
    subject: 'Tu código de verificación',
    html: `... (HTML del email con el OTP) ...`
  })
  if (error) throw new Error('EMAIL_SEND_FAILED')
  return data
}

module.exports = { sendVerificationEmail }