"use client"

import { useState } from "react"
import { CheckIcon, ArrowRightIcon, AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

type Step = {
  id: number
  label: string
  field: string
  placeholder: string
  type?: string
}

const steps: Step[] = [
  { id: 1, label: "Get Started", field: "signup", placeholder: "", type: "signup" },
  { id: 2, label: "Verify OTP", field: "otp", placeholder: "Enter 6-digit code", type: "otp" },
]

interface MultiStepFormProps {
  onComplete?: (userData: { name: string; email: string }) => void
  eventId?: string
}

function isDigit(char: string): boolean {
  return char >= "0" && char <= "9"
}

function keepOnlyDigits(value: string): string {
  return [...value].filter(isDigit).join("")
}

function isValidEmail(email: string): boolean {
  const trimmedEmail = email.trim()

  if (trimmedEmail.length < 3 || trimmedEmail.length > 254) return false
  if (trimmedEmail.includes(" ")) return false

  const atIndex = trimmedEmail.indexOf("@")
  const lastDotIndex = trimmedEmail.lastIndexOf(".")

  return (
    atIndex > 0 &&
    lastDotIndex > atIndex + 1 &&
    lastDotIndex < trimmedEmail.length - 1
  )
}

const validateEmail = (email: string): string => {
  if (!email?.trim()) return "L'adresse e-mail est requise"
  if (!isValidEmail(email)) return "Veuillez saisir une adresse e-mail valide"
  return ""
}

const renderQRCodeSection = (qrCode: string | null, isGeneratingQR: boolean, ticketCode: string | null) => {
  if (qrCode) {
    return (
      <div className="mt-4 flex flex-col items-center gap-3">
        <div className="relative p-3 bg-white rounded-xl border-2 border-border/50">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qrCode} alt="Event QR Code" className="w-48 h-48" />
        </div>
        <div className="space-y-2 text-center">
          <p className="text-xs font-medium text-muted-foreground">Your Event Ticket</p>
          {ticketCode && (
            <p className="text-xs text-muted-foreground/70 font-mono break-all">{ticketCode}</p>
          )}
        </div>
        <div className="flex gap-2 w-full pt-2">
          <Button
            onClick={() => {
              const link = document.createElement("a")
              link.href = qrCode
              link.download = `event-ticket-${ticketCode}.png`
              link.click()
            }}
            className="flex-1 text-xs border border-input bg-background hover:bg-accent hover:text-accent-foreground"
          >
            📥 Download
          </Button>
          <Button
            onClick={() => {
              const text = `My Event Ticket: ${ticketCode}`
              navigator.clipboard.writeText(text)
              alert("Ticket code copied!")
            }}
            className="flex-1 text-xs border border-input bg-background hover:bg-accent hover:text-accent-foreground"
          >
            📋 Copy Code
          </Button>
        </div>
      </div>
    )
  }

  if (isGeneratingQR) {
    return (
      <div className="mt-4 flex h-48 w-48 items-center justify-center rounded-xl border-2 border-dashed border-border/50 bg-muted/20">
        <p className="text-xs text-muted-foreground/60">Generating QR Code...</p>
      </div>
    )
  }

  return (
    <div className="mt-4 flex h-48 w-48 items-center justify-center rounded-xl border-2 border-dashed border-border/50 bg-muted/20">
      <div className="space-y-2 text-center">
        <div className="mx-auto h-32 w-32 bg-[linear-gradient(45deg,#000_25%,transparent_25%,transparent_75%,#000_75%,#000),linear-gradient(45deg,#000_25%,transparent_25%,transparent_75%,#000_75%,#000)] bg-size-[20px_20px] bg-position-[0_0,10px_10px] opacity-20" />
        <p className="text-xs text-muted-foreground/60">QR Code will appear here</p>
      </div>
    </div>
  )
}

export function MultiStepForm({ onComplete, eventId }: Readonly<MultiStepFormProps>) {
  const [currentStep, setCurrentStep] = useState(0)
  const [formData, setFormData] = useState<Record<string, string>>({})
  const [isComplete, setIsComplete] = useState(false)
  const [otpSent, setOtpSent] = useState(false)
  const [emailError, setEmailError] = useState("")
  const [qrCode, setQrCode] = useState<string | null>(null)
  const [ticketCode, setTicketCode] = useState<string | null>(null)
  const [isGeneratingQR, setIsGeneratingQR] = useState(false)

  const handleSendOTP = async (): Promise<boolean> => {
    const emailValidationError = validateEmail(formData.email)
    if (emailValidationError) {
      setEmailError(emailValidationError)
      return false
    }
    setEmailError("")

    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: formData.email }),
      })
      if (!res.ok) throw new Error("Failed to send OTP")
      setOtpSent(true)
      return true
    } catch (error) {
      console.error("Error sending OTP:", error)
      alert("Failed to send OTP. Please try again.")
      return false
    }
  }

  const handleGenerateQRCode = async (): Promise<void> => {
    if (!eventId) return
    setIsGeneratingQR(true)
    try {
      const qrRes = await fetch("/api/events/qrcode", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: formData.email,
          eventId,
          userName: formData.name,
          userEmail: formData.email,
        }),
      })
      if (qrRes.ok) {
        const qrData = await qrRes.json()
        setQrCode(qrData.qrCode)
        setTicketCode(qrData.ticketCode)
      }
    } catch (qrError) {
      console.error("Error generating QR code:", qrError)
    } finally {
      setIsGeneratingQR(false)
    }
  }

  const handleVerifyOTP = async (): Promise<boolean> => {
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: formData.email, code: formData.otp }),
      })
      if (!res.ok) throw new Error("Invalid OTP")
      await handleGenerateQRCode()
      setIsComplete(true)
      onComplete?.({ name: formData.name, email: formData.email })
      return true
    } catch (error) {
      console.error("Error verifying OTP:", error)
      alert("Invalid OTP. Please try again.")
      return false
    }
  }

  const handleNext = async () => {
    if (currentStep === 0) {
      const success = await handleSendOTP()
      if (success) setCurrentStep(currentStep + 1)
    } else if (currentStep === 1) {
      await handleVerifyOTP()
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value })
  }

  const progress = ((currentStep + 1) / steps.length) * 100

  if (isComplete) {
    return (
      <div className="w-full max-w-sm">
        <div className="relative overflow-hidden rounded-2xl border border-border/50 bg-linear-to-br from-background via-background to-muted/20 p-12 backdrop-blur">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(120,119,198,0.1),transparent_50%)]" />
          <div className="relative flex flex-col items-center gap-6 animate-in fade-in zoom-in-95 duration-700">
            <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-foreground/10 bg-foreground/5">
              <CheckIcon
                className="h-8 w-8 text-foreground animate-in zoom-in duration-500 delay-200"
                strokeWidth={2.5}
              />
            </div>
            <div className="space-y-2 text-center">
              <h2 className="text-xl font-medium tracking-tight text-balance">Success!</h2>
              <p className="text-sm text-muted-foreground/80">Welcome, {formData.name}</p>
              <p className="text-xs text-muted-foreground/60">Verification sent to {formData.email}</p>
            </div>

            {/* QR Code Display */}
            {renderQRCodeSection(qrCode, isGeneratingQR, ticketCode)}

            <Button
              onClick={() => {
                setIsComplete(false)
                setCurrentStep(0)
                setFormData({})
                setOtpSent(false)
                setQrCode(null)
                setTicketCode(null)
              }}
              className="w-full mt-6 border border-input bg-background hover:bg-accent hover:text-accent-foreground"
            >
              Start Over
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full max-w-sm">
      {/* Step Indicators */}
      <div className="mb-10 flex items-center justify-center gap-3">
        {steps.map((step, index) => (
          <div key={step.id} className="flex items-center gap-3">
            <button
              onClick={() => index < currentStep && setCurrentStep(index)}
              disabled={index > currentStep}
              className={cn(
                "group relative flex h-9 w-9 items-center justify-center rounded-full transition-all duration-700 ease-out",
                "disabled:cursor-not-allowed",
                index < currentStep && "bg-foreground/10 text-foreground/60",
                index === currentStep && "bg-foreground text-background shadow-[0_0_20px_-5px_rgba(0,0,0,0.3)]",
                index > currentStep && "bg-muted/50 text-muted-foreground/40",
              )}
            >
              {index < currentStep ? (
                <CheckIcon className="h-4 w-4 animate-in zoom-in duration-500" strokeWidth={2.5} />
              ) : (
                <span className="text-sm font-medium tabular-nums">{step.id}</span>
              )}
              {index === currentStep && (
                <div className="absolute inset-0 rounded-full bg-foreground/20 blur-md animate-pulse" />
              )}
            </button>
            {index < steps.length - 1 && (
              <div className="relative h-[1.5px] w-12">
                <div className="absolute inset-0 bg-[rgba(207,207,207,0.4)]" />
                <div
                  className="absolute inset-0 bg-foreground/30 transition-all duration-700 ease-out origin-left"
                  style={{
                    transform: `scaleX(${index < currentStep ? 1 : 0})`,
                  }}
                />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Progress Bar */}
      <div className="mb-8 overflow-hidden rounded-full bg-muted/30 h-0.5">
        <div
          className="h-full bg-linear-to-r from-foreground/60 to-foreground transition-all duration-1000 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Form Content */}
      <div className="space-y-8">
        {currentStep === 0 ? (
          <div key="signup" className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-700">
            <div className="flex items-baseline justify-between">
              <Label className="text-lg font-medium tracking-tight">Get Started</Label>
              <span className="text-xs font-medium text-muted-foreground/60 tabular-nums">1/2</span>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-sm">
                  Full Name
                </Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Your full name"
                  value={formData.name || ""}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  autoFocus
                  className="h-12 text-base transition-all duration-500 border-border/50 focus:border-foreground/20 bg-background/50 backdrop-blur"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm">
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={formData.email || ""}
                  onChange={(e) => {
                    handleInputChange("email", e.target.value)
                    setEmailError("")
                  }}
                  className={cn(
                    "h-12 text-base transition-all duration-500 border-border/50 focus:border-foreground/20 bg-background/50 backdrop-blur",
                    emailError && "border-destructive"
                  )}
                  aria-label="Email"
                  aria-describedby={emailError ? "email-error" : undefined}
                />
                {emailError && (
                  <p id="email-error" className="text-destructive text-xs mt-1 flex items-center gap-1">
                    <AlertTriangle className="h-3 w-3" />
                    {emailError}
                  </p>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div key="otp" className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-700">
            <div className="flex items-baseline justify-between">
              <Label htmlFor="otp" className="text-lg font-medium tracking-tight">
                Verify OTP
              </Label>
              <span className="text-xs font-medium text-muted-foreground/60 tabular-nums">2/2</span>
            </div>

            {otpSent && (
              <div className="rounded-lg border border-green-500/20 bg-green-500/5 p-3">
                <p className="text-xs text-green-700 dark:text-green-400">
                  OTP sent to {formData.email}. Check your email for the verification code.
                </p>
              </div>
            )}

            <div className="relative group">
              <Input
                id="otp"
                type="text"
                placeholder="Enter 6-digit code"
                value={formData.otp || ""}
                onChange={(e) => handleInputChange("otp", keepOnlyDigits(e.target.value).slice(0, 6))}
                maxLength={6}
                autoFocus
                className="h-14 text-base text-center tracking-widest font-mono transition-all duration-500 border-border/50 focus:border-foreground/20 bg-background/50 backdrop-blur"
              />
            </div>
          </div>
        )}

        <Button
          onClick={handleNext}
          disabled={
            currentStep === 0
              ? !formData.name?.trim() || !!validateEmail(formData.email)
              : !formData.otp?.trim() || formData.otp.length !== 6
          }
          className="w-full h-12 group relative transition-all duration-300 hover:shadow-lg hover:shadow-foreground/5"
        >
          <span className="flex items-center justify-center gap-2 font-medium">
            {currentStep === 0 ? "Send OTP" : "Verify & Complete"}
            <ArrowRightIcon
              className="h-4 w-4 transition-transform group-hover:translate-x-0.5 duration-300"
              strokeWidth={2}
            />
          </span>
        </Button>

        {currentStep > 0 && (
          <button
            onClick={() => {
              setCurrentStep(currentStep - 1)
              setOtpSent(false)
            }}
            className="w-full text-center text-sm text-muted-foreground/60 hover:text-foreground/80 transition-all duration-300"
          >
            Go back
          </button>
        )}
      </div>
    </div>
  )
}
