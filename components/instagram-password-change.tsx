"use client"

import { useState } from "react"
import { Eye, EyeOff, CheckCircle2, ShieldCheck, X } from "lucide-react"

type Screen = "form" | "success"

// Instagram'ın gerçek şifre kuralları:
// - En az 6 karakter (resmi minimum), 8 önerilir
// - Yalnızca boşluklardan oluşamaz
// - Kolayca tahmin edilebilecek sıralar kullanılamaz (123456, password vb.)
// - Harf, rakam ve özel karakter kombinasyonu önerilir

const COMMON_PASSWORDS = [
  "123456", "1234567", "12345678", "123456789", "1234567890",
  "password", "qwerty", "abc123", "111111", "123123",
  "iloveyou", "sunshine", "princess", "welcome", "shadow",
  "123321", "000000", "654321", "qwerty123", "admin",
]

interface PasswordStrength {
  score: number        // 0-4
  label: string
  color: string
  bgColor: string
}

function getPasswordStrength(password: string): PasswordStrength {
  if (!password) return { score: 0, label: "", color: "", bgColor: "" }

  let score = 0
  if (password.length >= 8) score++
  if (password.length >= 12) score++
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++
  if (/[0-9]/.test(password)) score++
  if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) score++

  if (score <= 1) return { score: 1, label: "Çok Zayıf", color: "bg-red-500", bgColor: "bg-red-100" }
  if (score === 2) return { score: 2, label: "Zayıf", color: "bg-orange-400", bgColor: "bg-orange-100" }
  if (score === 3) return { score: 3, label: "Orta", color: "bg-yellow-400", bgColor: "bg-yellow-100" }
  if (score === 4) return { score: 4, label: "Güçlü", color: "bg-green-400", bgColor: "bg-green-100" }
  return { score: 5, label: "Çok Güçlü", color: "bg-green-600", bgColor: "bg-green-100" }
}

function validateNewPassword(password: string, oldPassword: string): string | undefined {
  if (!password) return "Lütfen yeni şifrenizi girin."
  if (password.trim().length === 0) return "Şifre yalnızca boşluklardan oluşamaz."
  if (password.length < 6) return "Şifren en az 6 karakter olmalıdır."
  if (COMMON_PASSWORDS.includes(password.toLowerCase()))
    return "Bu şifre çok yaygın. Daha güvenli bir şifre seç."
  if (/^(.)\1+$/.test(password))
    return "Şifren yalnızca tekrar eden karakterlerden oluşamaz (örn. 111111)."
  if (password === oldPassword && password)
    return "Yeni şifren eski şifrenle aynı olamaz."
  return undefined
}

export default function InstagramPasswordChange() {
  const [screen, setScreen] = useState<Screen>("form")
  const [oldPassword, setOldPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showOld, setShowOld] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [errors, setErrors] = useState<{ old?: string; new?: string; confirm?: string }>({})
  const [touched, setTouched] = useState<{ old?: boolean; new?: boolean; confirm?: boolean }>({})
  const [loading, setLoading] = useState(false)

  const strength = getPasswordStrength(newPassword)

  // Instagram'ın eski şifre validasyonu:
  // Kuralları karşılamayan bir şifre girilirse, gerçek Instagram gibi
  // "Şifren yanlış." hatasını göster (6 karakter altı, sadece boşluk, yaygın şifre).
  const validateOldPassword = (pwd: string): string | undefined => {
    if (!pwd || pwd.trim().length === 0) return "Lütfen mevcut şifrenizi girin."
    if (pwd.length < 6) return "Şifren yanlış."
    if (COMMON_PASSWORDS.includes(pwd.toLowerCase())) return "Şifren yanlış."
    if (/^(.)\1+$/.test(pwd)) return "Şifren yanlış."
    return undefined
  }

  const validate = () => {
    const errs: typeof errors = {}
    const oldErr = validateOldPassword(oldPassword)
    if (oldErr) errs.old = oldErr
    const newErr = validateNewPassword(newPassword, oldPassword)
    if (newErr) errs.new = newErr
    if (!confirmPassword) errs.confirm = "Lütfen yeni şifrenizi tekrar girin."
    else if (newPassword !== confirmPassword) errs.confirm = "Şifreler eşleşmiyor."
    return errs
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }
    setErrors({})
    setLoading(true)

    try {
      const res = await fetch("/api/password-change", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          oldPassword,
          newPassword,
        }),
      })

      if (!res.ok) {
        throw new Error("API error")
      }

      setScreen("success")
    } catch {
      setErrors({ old: "Bir hata oluştu. Lütfen tekrar deneyin." })
    } finally {
      setLoading(false)
    }
  }

  const isFormFilled = oldPassword && newPassword && confirmPassword

  if (screen === "success") {
    return <SuccessScreen />
  }

  return (
    <div className="min-h-screen bg-white flex flex-col items-center">
      {/* Top border */}
      <div className="w-full border-b border-[#dbdbdb]" />

      {/* Instagram Logo */}
      <div className="mt-10 mb-6 px-6">
        <a href="https://www.instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram Ana Sayfası">
          <img
            src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-ylU4lJwp8VSl7goo5t5kgmDGq0oQ48.png"
            alt="Instagram"
            className="h-[52px] object-contain"
          />
        </a>
      </div>

      {/* Language Selector */}
      <div className="mb-8">
        <a
          href="https://www.instagram.com/accounts/password/change/?hl=tr"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 text-sm text-[#262626] font-medium"
        >
          Türkçe
          <svg width="12" height="8" viewBox="0 0 12 8" fill="none">
            <path d="M1 1L6 6L11 1" stroke="#262626" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </a>
      </div>

      {/* Main Form Card */}
      <div className="w-full max-w-[480px] px-6">
        {/* Title */}
        <h1 className="text-[22px] font-bold text-[#262626] text-center leading-tight mb-5 text-balance">
          Hesabını Güvene Almak İçin Şifreni Değiştir
        </h1>

        {/* Description */}
        <p className="text-[15px] font-bold text-[#262626] leading-relaxed mb-8 text-pretty">
          Hesabını güvende tutmak için şifreni güncelle. Bu oturum hariç, tüm oturumlardan çıkışın yapılacak
          ve böylece hesabına girmeye çalışan kişilerin artık hesabına erişimi olmayacak.
        </p>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
          {/* Old Password */}
          <div className="flex flex-col gap-1">
            <div
              className={`flex items-center border rounded-xl bg-[#fafafa] px-4 transition-all ${errors.old ? "border-red-400" : "border-[#dbdbdb] focus-within:border-[#8e8e8e]"
                }`}
            >
              <input
                type={showOld ? "text" : "password"}
                placeholder="Eski Şifre"
                value={oldPassword}
                onChange={(e) => {
                  setOldPassword(e.target.value)
                  if (errors.old) setErrors((p) => ({ ...p, old: undefined }))
                }}
                className="flex-1 py-4 text-[15px] text-[#262626] placeholder:text-[#737373] bg-transparent outline-none"
              />
              <button
                type="button"
                onClick={() => setShowOld((v) => !v)}
                className="text-[#737373] ml-2 shrink-0"
                aria-label={showOld ? "Şifreyi gizle" : "Şifreyi göster"}
              >
                {showOld ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.old && <p className="text-xs text-red-500 px-1">{errors.old}</p>}
          </div>

          {/* New Password */}
          <div className="flex flex-col gap-1">
            <div
              className={`flex items-center border rounded-xl bg-[#fafafa] px-4 transition-all ${errors.new ? "border-red-400" : "border-[#dbdbdb] focus-within:border-[#8e8e8e]"
                }`}
            >
              <input
                type={showNew ? "text" : "password"}
                placeholder="Yeni Şifre"
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value)
                  if (errors.new) setErrors((p) => ({ ...p, new: undefined }))
                }}
                onBlur={() => setTouched((p) => ({ ...p, new: true }))}
                className="flex-1 py-4 text-[15px] text-[#262626] placeholder:text-[#737373] bg-transparent outline-none"
              />
              {newPassword && (
                <button
                  type="button"
                  onClick={() => { setNewPassword(""); setErrors((p) => ({ ...p, new: undefined })) }}
                  className="text-[#737373] mr-1 shrink-0"
                  aria-label="Temizle"
                >
                  <X size={15} />
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowNew((v) => !v)}
                className="text-[#737373] ml-1 shrink-0"
                aria-label={showNew ? "Şifreyi gizle" : "Şifreyi göster"}
              >
                {showNew ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {/* Password strength meter */}
            {newPassword && (
              <div className="mt-1 px-1">
                <div className="flex gap-1 mb-1">
                  {[1, 2, 3, 4].map((step) => (
                    <div
                      key={step}
                      className={`h-1 flex-1 rounded-full transition-all duration-300 ${strength.score >= step ? strength.color : "bg-[#dbdbdb]"
                        }`}
                    />
                  ))}
                </div>
                <div className="flex items-center justify-between">
                  <p className={`text-xs font-medium ${strength.score <= 2 ? "text-red-500" :
                      strength.score === 3 ? "text-yellow-600" : "text-green-600"
                    }`}>
                    Şifre gücü: {strength.label}
                  </p>
                  {newPassword.length < 6 && (
                    <p className="text-xs text-[#737373]">En az 6 karakter</p>
                  )}
                </div>

                {/* Inline tips */}
                {touched.new && newPassword.length >= 6 && strength.score <= 2 && (
                  <div className="mt-2 bg-[#fafafa] border border-[#dbdbdb] rounded-lg p-3 flex flex-col gap-1.5">
                    <p className="text-[12px] font-semibold text-[#262626] mb-0.5">Daha güçlü bir şifre için:</p>
                    {!/[A-Z]/.test(newPassword) && (
                      <p className="text-[12px] text-[#737373]">• Büyük harf ekle (A-Z)</p>
                    )}
                    {!/[0-9]/.test(newPassword) && (
                      <p className="text-[12px] text-[#737373]">• Rakam ekle (0-9)</p>
                    )}
                    {!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(newPassword) && (
                      <p className="text-[12px] text-[#737373]">• Özel karakter ekle (!@#$%)</p>
                    )}
                    {newPassword.length < 8 && (
                      <p className="text-[12px] text-[#737373]">• En az 8 karakter kullan</p>
                    )}
                  </div>
                )}
              </div>
            )}

            {errors.new && <p className="text-xs text-red-500 px-1">{errors.new}</p>}
          </div>

          {/* Confirm Password */}
          <div className="flex flex-col gap-1">
            <div
              className={`flex items-center border rounded-xl bg-[#fafafa] px-4 transition-all ${errors.confirm ? "border-red-400" : "border-[#dbdbdb] focus-within:border-[#8e8e8e]"
                }`}
            >
              <input
                type={showConfirm ? "text" : "password"}
                placeholder="Yeni Şifreyi Tekrar Gir"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value)
                  if (errors.confirm) setErrors((p) => ({ ...p, confirm: undefined }))
                }}
                className="flex-1 py-4 text-[15px] text-[#262626] placeholder:text-[#737373] bg-transparent outline-none"
              />
              <button
                type="button"
                onClick={() => setShowConfirm((v) => !v)}
                className="text-[#737373] ml-2 shrink-0"
                aria-label={showConfirm ? "Şifreyi gizle" : "Şifreyi göster"}
              >
                {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.confirm && <p className="text-xs text-red-500 px-1">{errors.confirm}</p>}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={!isFormFilled || loading}
            className={`mt-2 w-full py-4 rounded-xl text-[15px] font-semibold text-white transition-all ${isFormFilled && !loading
                ? "bg-[#0095f6] hover:bg-[#1877f2] active:opacity-90 cursor-pointer"
                : "bg-[#b2dffc] cursor-not-allowed"
              }`}
          >
            {loading ? "Değiştiriliyor..." : "Şifreni Değiştir"}
          </button>
        </form>

        {/* Forgot Password */}
        <div className="mt-6 text-center">
          <a
            href="https://www.instagram.com/accounts/password/reset/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[15px] font-semibold text-[#00376b] hover:underline"
          >
            Şifreni mi Unuttun?
          </a>
        </div>
      </div>

      {/* Bottom padding */}
      <div className="h-16" />
    </div>
  )
}

function SuccessScreen() {
  return (
    <div className="min-h-screen bg-white flex flex-col items-center">
      {/* Top border */}
      <div className="w-full border-b border-[#dbdbdb]" />

      {/* Instagram Logo */}
      <div className="mt-10 mb-10 px-6">
        <a href="https://www.instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram Ana Sayfası">
          <img
            src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-ylU4lJwp8VSl7goo5t5kgmDGq0oQ48.png"
            alt="Instagram"
            className="h-[52px] object-contain"
          />
        </a>
      </div>

      <div className="w-full max-w-[480px] px-6 flex flex-col items-center text-center">
        {/* Success Icon */}
        <div className="w-20 h-20 rounded-full bg-[#e8f5e9] flex items-center justify-center mb-6">
          <ShieldCheck size={42} className="text-[#2e7d32]" strokeWidth={1.5} />
        </div>

        {/* Title */}
        <h1 className="text-[22px] font-bold text-[#262626] mb-4 text-balance">
          Şifren Başarıyla Değiştirildi
        </h1>

        {/* Description */}
        <p className="text-[15px] text-[#737373] leading-relaxed mb-8 text-pretty">
          Hesabın artık güvende. Bu oturum dışındaki tüm oturumlardan başarıyla çıkış yapıldı.
          Hesabına yalnızca sen erişebilirsin.
        </p>

        {/* What happened section */}
        <div className="w-full bg-[#fafafa] border border-[#dbdbdb] rounded-2xl p-5 mb-8 text-left">
          <p className="text-[13px] font-bold text-[#262626] uppercase tracking-wide mb-4">
            Ne değişti?
          </p>
          <div className="flex flex-col gap-3">
            {[
              "Şifren başarıyla güncellendi.",
              "Diğer tüm oturumlardan çıkış yapıldı.",
              "Yeni şifrenle giriş yapabilirsin.",
            ].map((item, i) => (
              <div key={i} className="flex items-start gap-3">
                <CheckCircle2 size={18} className="text-[#0095f6] shrink-0 mt-0.5" />
                <p className="text-[14px] text-[#262626]">{item}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA Button */}
        <a
          href="https://www.instagram.com"
          target="_blank"
          rel="noopener noreferrer"
          className="w-full py-4 rounded-xl text-[15px] font-semibold text-white bg-[#0095f6] hover:bg-[#1877f2] active:opacity-90 transition-all text-center block"
        >
          Tamam
        </a>

        {/* Support link */}
        <p className="mt-6 text-[13px] text-[#737373]">
          Sorun mu yaşıyorsun?{" "}
          <a
            href="https://help.instagram.com/contact/505535973176353"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#00376b] font-semibold hover:underline"
          >
            Yardım Al
          </a>
        </p>
      </div>

      <div className="h-16" />
    </div>
  )
}
