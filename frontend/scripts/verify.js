let userEmail = ''
    let resendCooldown = null

    // ── Init ──────────────────────────────────────────────────────────
    window.addEventListener('DOMContentLoaded', () => {
      // Si ya tiene sesión activa, ir al dashboard
      if (Auth.isLoggedIn()) {
        window.location.href = 'dashboard.html'
        return
      }

      // Recuperar email prellenado por login.html al registrarse
      userEmail = sessionStorage.getItem('bp_pending_email') || ''
      if (userEmail) {
        document.getElementById('email-display').textContent = userEmail
      } else {
        // Si no hay email guardado, mandarlo a login
        window.location.href = 'login.html'
        return
      }

      // Setup OTP inputs
      setupOtpInputs()

      // Focus en el primer campo al cargar
      document.getElementById('otp-0').focus()
    })

    // ── OTP input behavior ────────────────────────────────────────────
    function setupOtpInputs() {
      const inputs = Array.from({ length: 6 }, (_, i) => document.getElementById(`otp-${i}`))

      inputs.forEach((input, idx) => {
        input.addEventListener('input', (e) => {
          const val = e.target.value.replace(/\D/g, '')
          e.target.value = val

          if (val) {
            e.target.classList.add('filled')
            // Si pegaron varios dígitos de golpe (ej: desde el SMS)
            if (val.length > 1) {
              distributeOtp(val, idx, inputs)
              return
            }
            if (idx < 5) inputs[idx + 1].focus()
          } else {
            e.target.classList.remove('filled')
          }
        })

        input.addEventListener('keydown', (e) => {
          if (e.key === 'Backspace' && !input.value && idx > 0) {
            inputs[idx - 1].value = ''
            inputs[idx - 1].classList.remove('filled')
            inputs[idx - 1].focus()
          }
          if (e.key === 'Enter') doVerify()
        })

        input.addEventListener('paste', (e) => {
          e.preventDefault()
          const pasted = (e.clipboardData || window.clipboardData)
            .getData('text')
            .replace(/\D/g, '')
            .slice(0, 6)
          distributeOtp(pasted, 0, inputs)
        })
      })
    }

    function distributeOtp(digits, startIdx, inputs) {
      for (let i = 0; i < digits.length && startIdx + i < 6; i++) {
        inputs[startIdx + i].value = digits[i]
        inputs[startIdx + i].classList.add('filled')
      }
      // Focus en el siguiente vacío o en el último
      const nextEmpty = inputs.findIndex((inp, i) => i >= startIdx && !inp.value)
      const focusIdx = nextEmpty === -1 ? 5 : nextEmpty
      inputs[focusIdx].focus()
    }

    function getOtpValue() {
      return Array.from({ length: 6 }, (_, i) =>
        document.getElementById(`otp-${i}`).value
      ).join('')
    }

    function clearOtp() {
      for (let i = 0; i < 6; i++) {
        const el = document.getElementById(`otp-${i}`)
        el.value = ''
        el.classList.remove('filled')
      }
      document.getElementById('otp-0').focus()
    }

    // ── Alerts ────────────────────────────────────────────────────────
    function showAlert(msg, type) {
      const el = document.getElementById('alert-verify')
      el.textContent = msg
      el.className = 'alert ' + (type === 'ok' ? 'show-ok' : 'show-err')
    }

    function hideAlert() {
      const el = document.getElementById('alert-verify')
      el.textContent = ''
      el.className = 'alert'
    }

    function setLoading(loading) {
      document.getElementById('btn-verify').disabled = loading
      document.getElementById('spin-verify').style.display = loading ? 'block' : 'none'
    }

    // ── Verify ────────────────────────────────────────────────────────
    async function doVerify() {
      const code = getOtpValue()

      hideAlert()

      if (code.length < 6) {
        showAlert('Ingresa los 6 dígitos del código.', 'err')
        return
      }

      setLoading(true)

      try {
        const res = await fetch(API + '/auth/verify-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: userEmail, code })
        })

        const data = await res.json()

        if (!res.ok) {
          showAlert(data.error || 'Código incorrecto.', 'err')
          clearOtp()
          return
        }

        // El backend ahora devuelve accessToken/refreshToken/user tras verificar
        Auth.saveSession(data)

        showAlert('¡Cuenta verificada! Redirigiendo al Dashboard', 'ok')
        sessionStorage.removeItem('bp_pending_email')

        setTimeout(() => {
          window.location.href = 'dashboard.html'
        }, 1800)

      } catch {
        showAlert('No se pudo conectar con el servidor.', 'err')
      } finally {
        setLoading(false)
      }
    }

    // ── Resend con cooldown de 60 seg ─────────────────────────────────
    async function doResend() {
      if (resendCooldown) return

      hideAlert()

      try {
        const res = await fetch(API + '/auth/resend-code', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: userEmail })
        })

        const data = await res.json()

        if (!res.ok) {
          showAlert(data.error || 'No se pudo reenviar el código.', 'err')
          return
        }

        showAlert('Código reenviado. Revisa tu email.', 'ok')
        clearOtp()
        startResendCooldown(60)

      } catch {
        showAlert('No se pudo conectar con el servidor.', 'err')
      }
    }

    function startResendCooldown(seconds) {
      const btn   = document.getElementById('btn-resend')
      const timer = document.getElementById('resend-timer')
      btn.style.display   = 'none'
      timer.style.display = 'inline'

      let remaining = seconds
      timer.textContent = `Reenviar en ${remaining}s`

      resendCooldown = setInterval(() => {
        remaining--
        timer.textContent = `Reenviar en ${remaining}s`
        if (remaining <= 0) {
          clearInterval(resendCooldown)
          resendCooldown = null
          btn.style.display   = 'inline'
          timer.style.display = 'none'
        }
      }, 1000)
    }

    // ── Back ──────────────────────────────────────────────────────────
    function goBack() {
      sessionStorage.removeItem('bp_pending_email')
      window.location.href = 'login.html'
    }