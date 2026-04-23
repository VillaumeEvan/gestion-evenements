'use client';

import * as React from 'react';
import { useCallback, useState } from 'react';
import { cn } from '@/lib/utils';
import {
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  AlertTriangle,
  KeyRound,
  Loader2,
  CheckCircle2,
} from 'lucide-react';

// Types
type AuthMode = 'login' | 'signup' | 'reset';
type RegistrationStep = 'details' | 'verification' | 'complete';

interface AuthFormProps {
  onSuccess?: (userData: { email: string; name?: string }) => void;
  onClose?: () => void;
  initialMode?: AuthMode;
  className?: string;
}

interface FormData {
  name: string;
  email: string;
  password: string;
  accountType: string;
  confirmPassword: string;
  phone: string;
  agreeToTerms: boolean;
  verificationCode: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  phone?: string;
  agreeToTerms?: string;
  general?: string;
  verificationCode?: string;
  [key: string]: string | undefined;
}

// Password strength helper
const calculatePasswordStrength = (password: string) => {
  const requirements = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /\d/.test(password),
    special: /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password),
  };
  const score = Object.values(requirements).filter(Boolean).length;
  const feedback: string[] = [];
  if (!requirements.length) feedback.push('Au moins 8 caractères');
  if (!requirements.uppercase) feedback.push('Une lettre majuscule');
  if (!requirements.lowercase) feedback.push('Une lettre minuscule');
  if (!requirements.number) feedback.push('Un chiffre');
  if (!requirements.special) feedback.push('Un caractère spécial');
  return { score, feedback, requirements };
};

const getPasswordStrengthColor = (score: number): string => {
  if (score <= 1) return 'bg-destructive';
  if (score <= 2) return 'bg-orange-500';
  if (score <= 3) return 'bg-yellow-500';
  if (score <= 4) return 'bg-blue-500';
  return 'bg-primary';
};

const getPasswordStrengthTextColor = (score: number): string => {
  if (score <= 1) return 'text-destructive';
  if (score <= 2) return 'text-orange-500';
  if (score <= 3) return 'text-yellow-500';
  if (score <= 4) return 'text-blue-500';
  return 'text-primary';
};

const getPasswordStrengthText = (score: number): string => {
  if (score <= 1) return 'Très faible';
  if (score <= 2) return 'Faible';
  if (score <= 3) return 'Moyen';
  if (score <= 4) return 'Bon';
  return 'Fort';
};

const PasswordStrengthIndicator: React.FC<{ password: string }> = ({ password }) => {
  if (!password) return null;
  const { score, feedback } = calculatePasswordStrength(password);
  const colorClass = getPasswordStrengthColor(score);
  const textColorClass = getPasswordStrengthTextColor(score);
  const text = getPasswordStrengthText(score);
  
  return (
    <div className="mt-3 space-y-3 animate-in fade-in slide-in-from-top-2 duration-300">
      <div className="flex items-center gap-3">
        <div className="flex-1 bg-muted/60 rounded-full h-1.5 overflow-hidden flex gap-1">
          {[1, 2, 3, 4, 5].map((level) => (
            <div 
              key={level} 
              className={cn(
                "h-full flex-1 rounded-full transition-all duration-500",
                score >= level ? colorClass : "bg-transparent"
              )} 
            />
          ))}
        </div>
        <span className={cn("text-xs font-medium min-w-16 text-right transition-colors", textColorClass)}>
          {text}
        </span>
      </div>
      {feedback.length > 0 && (
        <div className="grid grid-cols-2 gap-2">
          {feedback.map((f) => (
            <div key={f} className="flex items-center gap-1.5 text-xs text-muted-foreground/80">
              <div className="w-1 h-1 rounded-full bg-amber-500/50" />
              <span>{f}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// Modern animated input wrapper component
const InputWrapper = ({ icon, error, children }: { icon: React.ReactNode, error?: string, children: React.ReactNode }) => (
  <div className="group relative">
    <div className={cn(
      "absolute left-4 top-1/2 -translate-y-1/2 transition-colors duration-300 pointer-events-none",
      error ? "text-destructive" : "text-muted-foreground group-focus-within:text-primary"
    )}>
      {icon}
    </div>
    {children}
    {error && (
      <p className="text-destructive text-xs mt-1.5 flex items-center gap-1.5 animate-in slide-in-from-top-1 opacity-0 fill-mode-forwards">
        <AlertTriangle className="h-3.5 w-3.5" />{error}
      </p>
    )}
  </div>
);

export function AuthForm({ onSuccess, onClose, initialMode = 'login', className }: Readonly<AuthFormProps>) {
  const [authMode, setAuthMode] = useState<AuthMode>(initialMode);
  const [registrationStep, setRegistrationStep] = useState<RegistrationStep>('details');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    agreeToTerms: false,
    verificationCode: '',
    accountType: 'participant',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [fieldTouched, setFieldTouched] = useState<Record<string, boolean>>({});

  React.useEffect(() => {
    const savedEmail = localStorage.getItem('userEmail');
    if (savedEmail && authMode === 'login') setFormData((p) => ({ ...p, email: savedEmail }));
  }, [authMode]);

  React.useEffect(() => {
    if (!successMessage) return;
    const t = setTimeout(() => setSuccessMessage(''), 4000);
    return () => clearTimeout(t);
  }, [successMessage]);

  const validateName = useCallback((v: string) => {
    if (authMode === 'signup' && !v.trim()) return "Le nom est requis";
    return '';
  }, [authMode]);

  const validateEmail = useCallback((v: string) => {
    if (!v?.trim()) return "L'adresse e-mail est requise";
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(v)) return "Veuillez saisir une adresse e-mail valide";
    return '';
  }, []);

  const validatePassword = useCallback((v: string) => {
    if (!v) return "Le mot de passe est requis";
    if (v.length < 8) return "Le mot de passe doit contenir au moins 8 caractères";
    if (authMode === 'signup') {
      const s = calculatePasswordStrength(v);
      if (s.score < 3) return "Le mot de passe est trop faible";
    }
    return '';
  }, [authMode]);

  const validateConfirmPassword = useCallback((v: string) => {
    if (authMode === 'signup' && v !== formData.password) return "Les mots de passe ne correspondent pas";
    return '';
  }, [authMode, formData.password]);

  const validatePhone = useCallback((v: string) => {
    if (v && !/^\+?[\d\s\-()]+$/.test(v)) return "Veuillez saisir un numéro de téléphone valide";
    return '';
  }, []);

  const validateVerificationCode = useCallback((v: string) => {
    if (authMode === 'signup' && registrationStep === 'verification' && !/^\d{6}$/.test(v)) {
      return "Le code de vérification doit contenir 6 chiffres";
    }
    return '';
  }, [authMode, registrationStep]);

  const validateAgreeToTerms = useCallback((v: boolean) => {
    if (authMode === 'signup' && !v) return "Vous devez accepter les conditions d'utilisation";
    return '';
  }, [authMode]);

  const validateField = useCallback((field: keyof FormData, value: string | boolean) => {
    switch (field) {
      case 'name': return validateName(String(value));
      case 'email': return validateEmail(String(value));
      case 'password': return validatePassword(String(value));
      case 'confirmPassword': return validateConfirmPassword(String(value));
      case 'phone': return validatePhone(String(value));
      case 'accountType': return '';
      case 'verificationCode': return validateVerificationCode(String(value));
      case 'agreeToTerms': return validateAgreeToTerms(Boolean(value));
      default: return '';
    }
  }, [validateName, validateEmail, validatePassword, validateConfirmPassword, validatePhone, validateVerificationCode, validateAgreeToTerms]);

  const handleInputChange = useCallback((field: keyof FormData, value: string | boolean) => {
    setFormData((p) => ({ ...p, [field]: value }));
    if (fieldTouched[field]) {
      const error = validateField(field, value);
      setErrors((p) => ({ ...p, [field as string]: error || undefined }));
    }
  }, [fieldTouched, validateField]);

  const handleFieldBlur = useCallback((field: keyof FormData) => {
    setFieldTouched((p) => ({ ...p, [field]: true }));
    const value = formData[field];
    const error = validateField(field, value);
    setErrors((p) => ({ ...p, [field as string]: error || undefined }));
  }, [formData, validateField]);

  const validateForm = useCallback(() => {
    const newErrors: FormErrors = {};
    const fields: (keyof FormData)[] = ['email', 'password'];
    if (authMode === 'signup') fields.push('name');
    if (registrationStep === 'verification') fields.push('verificationCode');
    fields.forEach((f) => {
      const err = validateField(f, formData[f]);
      if (err) newErrors[f as string] = err;
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [authMode, registrationStep, formData, validateField]);

  const handleLoginSubmit = async () => {
    await new Promise((r) => setTimeout(r, 700));
    setSuccessMessage("Connexion réussie");
    onSuccess?.({ email: formData.email });
  };

  const handleSignupDetailsSubmit = async () => {
    const res = await fetch('/api/auth/send-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: formData.email }),
    });
    if (!res.ok) throw new Error("Erreur lors de l'envoi du code");
    setRegistrationStep('verification');
    setSuccessMessage("Compte créé ! Veuillez vérifier votre e-mail.");
  };

  const handleSignupVerificationSubmit = async () => {
    const res = await fetch('/api/auth/verify-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: formData.email, code: formData.verificationCode }),
    });
    if (!res.ok) {
      setErrors({ verificationCode: "Code invalide ou expiré" });
      return;
    }
    setRegistrationStep('complete');
    setSuccessMessage("E-mail vérifié avec succès !");
    onSuccess?.({ email: formData.email, name: formData.name });
  };

  const handleResetSubmit = async () => {
    await new Promise((r) => setTimeout(r, 700));
    setSuccessMessage("E-mail de réinitialisation envoyé !");
    setTimeout(() => setAuthMode('login'), 2000);
  };

  const handleSubmit = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsLoading(true);
    setErrors({});
    try {
      if (authMode === 'login') {
        await handleLoginSubmit();
      } else if (authMode === 'signup' && registrationStep === 'details') {
        await handleSignupDetailsSubmit();
      } else if (authMode === 'signup' && registrationStep === 'verification') {
        await handleSignupVerificationSubmit();
      } else if (authMode === 'reset') {
        await handleResetSubmit();
      }
    } catch (err) {
      if (err instanceof Error) setErrors({ general: err.message });
      else setErrors({ general: "Échec de l'authentification. Veuillez réessayer." });
    } finally {
      setIsLoading(false);
    }
  };

  const submitLabel = authMode === 'login' ? 'Se connecter' : 'Créer un compte';

  const getAuthTitle = (): string => {
    if (authMode === 'login') return 'Bienvenue à nouveau';
    if (authMode === 'reset') return 'Réinitialiser le mot de passe';
    return 'Créer un compte';
  };

  const getAuthDescription = (): string => {
    if (authMode === 'login') return 'Ravi de vous revoir ! Veuillez entrer vos coordonnées.';
    if (authMode === 'reset') return 'Récupérez l\'accès à votre compte en toute sécurité.';
    return 'Rejoignez-nous aujourd\'hui et commencez votre aventure.';
  };

  const getToggleAuthModeText = (): string => {
    return authMode === 'login' ? "Vous n'avez pas de compte ? " : 'Vous avez déjà un compte ? ';
  };

  const getToggleAuthModeButtonText = (): string => {
    return authMode === 'login' ? "S'inscrire" : 'Se connecter';
  };

  const getToggleAuthMode = (): 'signup' | 'login' => {
    return authMode === 'login' ? 'signup' : 'login';
  };

  const renderResetForm = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="text-center mb-8">
        <div className="mx-auto w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-6">
          <KeyRound className="h-8 w-8 text-primary" />
        </div>
        <p className="text-muted-foreground text-sm max-w-xs mx-auto">Entrez votre adresse e-mail et nous vous enverrons un lien pour réinitialiser votre mot de passe.</p>
      </div>

      <InputWrapper icon={<Mail className="h-5 w-5" />} error={errors.email}>
        <input
          type="email"
          placeholder="Entrez votre email"
          value={formData.email}
          onChange={(e) => handleInputChange('email', e.target.value)}
          onBlur={() => handleFieldBlur('email')}
          className={cn(
            'w-full pl-12 pr-4 py-3.5 bg-muted/40 hover:bg-muted/60 focus:bg-background border-2 rounded-2xl transition-all duration-300 outline-none',
            errors.email 
              ? 'border-destructive/50 focus:border-destructive' 
              : 'border-transparent focus:border-primary/30 focus:ring-4 focus:ring-primary/10'
          )}
        />
      </InputWrapper>

      <button type="submit" disabled={isLoading || !formData.email} className={cn(
        'cursor-pointer w-full bg-primary text-primary-foreground py-3.5 rounded-2xl font-medium shadow-lg hover:shadow-primary/25',
        'transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]',
        'disabled:opacity-60 disabled:pointer-events-none disabled:scale-100 flex items-center justify-center gap-2'
      )}>
        {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : (<><KeyRound className="h-5 w-5" />Envoyer le lien</>)}
      </button>

      <div className="text-center">
        <button type="button" onClick={() => setAuthMode('login')} className="cursor-pointer text-muted-foreground text-sm hover:text-foreground transition-colors">
          Retour à la <span className="text-primary font-semibold">connexion</span>
        </button>
      </div>
    </div>
  );

  const renderVerificationForm = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
      <div className="text-center mb-8">
        <div className="mx-auto w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-6 shadow-sm">
          <Mail className="h-8 w-8 text-primary" />
        </div>
        <h3 className="text-xl font-bold mb-2">Vérifiez votre e-mail</h3>
        <p className="text-muted-foreground text-sm">Nous avons envoyé un code à 6 chiffres à <br/><span className="font-semibold text-foreground">{formData.email}</span></p>
      </div>

      <div className="group relative">
        <input
          type="text"
          placeholder="• • • • • •"
          value={formData.verificationCode}
          onChange={(e) => {
            const raw = String((e.target as HTMLInputElement).value);
            const value = raw.replaceAll(/\D/g, '').slice(0, 6);
            handleInputChange('verificationCode', value);
          }}
          onBlur={() => handleFieldBlur('verificationCode')}
          className={cn(
            'w-full text-center py-4 px-4 bg-muted/40 hover:bg-muted/60 focus:bg-background border-2 rounded-2xl text-3xl tracking-[1em] font-medium transition-all duration-300 outline-none placeholder:tracking-normal',
            errors.verificationCode 
              ? 'border-destructive/50 focus:border-destructive' 
              : 'border-transparent focus:border-primary/30 focus:ring-4 focus:ring-primary/10'
          )}
          maxLength={6}
        />
        {errors.verificationCode && <p className="text-destructive text-xs mt-2 flex items-center justify-center gap-1.5 animate-in slide-in-from-top-1 opacity-0 fill-mode-forwards"><AlertTriangle className="h-3.5 w-3.5" />{errors.verificationCode}</p>}
      </div>

      <button type="submit" disabled={isLoading || formData.verificationCode.length !== 6} className={cn(
        'cursor-pointer w-full bg-primary text-primary-foreground py-3.5 rounded-2xl font-medium shadow-lg hover:shadow-primary/25',
        'transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]',
        'disabled:opacity-60 disabled:pointer-events-none flex items-center justify-center gap-2'
      )}>
        {isLoading ? <Loader2 className="h-5 w-5 animate-spin " /> : 'Vérifier le code'}
      </button>

      <div className="text-center">
        <button type="button" onClick={() => setRegistrationStep('details')} className="cursor-pointer text-muted-foreground hover:text-primary text-sm font-medium transition-colors">Retour aux détails</button>
      </div>
    </div>
  );

  const renderCompleteForm = () => (
    <div className="text-center space-y-8 py-4 animate-in zoom-in-95 duration-500">
      <div className="relative mx-auto w-24 h-24">
        <div className="absolute inset-0 bg-green-500/20 rounded-full animate-ping opacity-75" />
        <div className="relative flex items-center justify-center w-full h-full rounded-full bg-green-100 text-green-600 shadow-xl shadow-green-500/20">
          <CheckCircle2 className="w-12 h-12" />
        </div>
      </div>
      <div>
        <h3 className="text-3xl font-bold mb-3">Bienvenue !</h3>
        <p className="text-muted-foreground text-lg">Votre compte a été créé avec succès.</p>
      </div>
      <button onClick={onClose} className={cn(
        'cursor-pointer w-full bg-primary text-primary-foreground py-4 rounded-2xl font-bold text-lg shadow-xl shadow-primary/20',
        'transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] hover:shadow-primary/30'
      )}>
        Commencer l&apos;aventure
      </button>
    </div>
  );

  const renderLoginSignupForm = () => (
    <div className="space-y-5 animate-in fade-in slide-in-from-bottom-2 duration-400">
      {authMode === 'signup' && (
        <InputWrapper icon={<User className="h-5 w-5" />} error={errors.name}>
          <input 
            type="text" 
            placeholder="Nom complet" 
            value={formData.name} 
            onChange={(e) => handleInputChange('name', e.target.value)} 
            onBlur={() => handleFieldBlur('name')} 
            className={cn(
              'w-full pl-12 pr-4 py-3.5 bg-muted/40 hover:bg-muted/60 focus:bg-background border-2 rounded-2xl transition-all duration-300 outline-none',
              errors.name ? 'border-destructive/50 focus:border-destructive' : 'border-transparent focus:border-primary/30 focus:ring-4 focus:ring-primary/10'
            )} 
          />
        </InputWrapper>
      )}

      <InputWrapper icon={<Mail className="h-5 w-5" />} error={errors.email}>
        <input 
          type="email" 
          placeholder="Adresse e-mail" 
          value={formData.email} 
          onChange={(e) => handleInputChange('email', e.target.value)} 
          onBlur={() => handleFieldBlur('email')} 
          className={cn(
            'w-full pl-12 pr-4 py-3.5 bg-muted/40 hover:bg-muted/60 focus:bg-background border-2 rounded-2xl transition-all duration-300 outline-none',
            errors.email ? 'border-destructive/50 focus:border-destructive' : 'border-transparent focus:border-primary/30 focus:ring-4 focus:ring-primary/10'
          )} 
        />
      </InputWrapper>

      <div>
        <div className="group relative">
          <Lock className={cn(
            "absolute left-4 top-1/2 -translate-y-1/2 transition-colors duration-300 pointer-events-none",
            errors.password ? "text-destructive" : "text-muted-foreground group-focus-within:text-primary"
          )} />
          <input 
            type={showPassword ? 'text' : 'password'} 
            placeholder="Mot de passe" 
            value={formData.password} 
            onChange={(e) => handleInputChange('password', e.target.value)} 
            onBlur={() => handleFieldBlur('password')} 
            className={cn(
              'w-full pl-12 pr-12 py-3.5 bg-muted/40 hover:bg-muted/60 focus:bg-background border-2 rounded-2xl transition-all duration-300 outline-none',
              errors.password ? 'border-destructive/50 focus:border-destructive' : 'border-transparent focus:border-primary/30 focus:ring-4 focus:ring-primary/10'
            )} 
          />
          <button 
            type="button" 
            onClick={() => setShowPassword((s) => !s)} 
            className="cursor-pointer absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
          >
            {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </button>
          
          {errors.password && (
            <p className="text-destructive text-xs mt-1.5 flex items-center gap-1.5 animate-in slide-in-from-top-1 opacity-0 fill-mode-forwards">
              <AlertTriangle className="h-3.5 w-3.5" />{errors.password}
            </p>
          )}
        </div>
        {authMode === 'signup' && <PasswordStrengthIndicator password={formData.password} />}
      </div>

      <div className="flex items-center justify-between pt-1">
        {authMode === 'login' ? (
          <div className="flex justify-end w-full">
            <button 
              type="button" 
              onClick={() => setAuthMode('reset')} 
              className="text-sm font-medium text-primary hover:text-primary/80 transition-colors"
            >
              Mot de passe oublié ?
            </button>
          </div>
        ) : null}
      </div>

      <button 
        type="submit" 
        disabled={isLoading} 
        className={cn(
          'cursor-pointer w-full bg-primary text-primary-foreground py-3.5 rounded-2xl font-semibold shadow-lg hover:shadow-primary/25',
          'transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]',
          'disabled:opacity-60 disabled:pointer-events-none flex items-center justify-center gap-2 mt-2'
        )}
      >
        {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : submitLabel}
      </button>
    </div>
  );

  const renderAuthContent = () => {
    if (authMode === 'reset') return renderResetForm();
    if (authMode === 'signup' && registrationStep === 'verification') return renderVerificationForm();
    if (authMode === 'signup' && registrationStep === 'complete') return renderCompleteForm();
    return renderLoginSignupForm();
  };

  return (
    <dialog 
      open 
      className={cn(
        'p-8 w-[92%] sm:w-110 mx-auto bg-card/95 backdrop-blur-xl border border-border/50 rounded-[2rem] shadow-2xl',
        'animate-in fade-in zoom-in-95 duration-300 ease-out flex flex-col',
        className
      )}
      aria-labelledby="auth-title"
    >
      {successMessage && (
        <div className="mb-6 px-4 py-3 bg-green-500/10 border border-green-500/20 rounded-xl flex items-start gap-3 animate-in slide-in-from-top-2">
          <CheckCircle2 className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
          <span className="text-green-600 font-medium text-sm leading-snug">{successMessage}</span>
        </div>
      )}
      
      {errors.general && (
        <div className="mb-6 px-4 py-3 bg-destructive/10 border border-destructive/20 rounded-xl flex items-start gap-3 animate-in slide-in-from-top-2">
          <AlertTriangle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
          <span className="text-destructive font-medium text-sm leading-snug">{errors.general}</span>
        </div>
      )}

      {registrationStep !== 'complete' && (
        <div className="text-center mb-8">
          <h2 id="auth-title" className="text-3xl font-extrabold mb-3 tracking-tight">{getAuthTitle()}</h2>
          <p className="text-muted-foreground text-sm">{getAuthDescription()}</p>
        </div>
      )}

      {authMode !== 'reset' && registrationStep === 'details' && (
        <div className="flex relative bg-muted/60 rounded-2xl p-1.5 mb-8">
          <div 
            className="absolute inset-y-1.5 w-[calc(50%-0.375rem)] bg-background rounded-xl shadow-sm transition-all duration-300 ease-in-out"
            style={{ left: authMode === 'login' ? '0.375rem' : 'calc(50% + 0.375rem)' }}
          />
          <button 
            onClick={() => setAuthMode('login')} 
            className={cn(
              'cursor-pointer relative z-10 flex-1 py-2.5 rounded-xl text-sm font-semibold transition-colors duration-300', 
              authMode === 'login' ? 'text-foreground' : 'text-muted-foreground hover:text-foreground/80'
            )} 
            type="button"
          >
            Connexion
          </button>
          <button 
            onClick={() => { setAuthMode('signup'); setRegistrationStep('details'); }} 
            className={cn(
              'cursor-pointer relative z-10 flex-1 py-2.5 rounded-xl text-sm font-semibold transition-colors duration-300', 
              authMode === 'signup' ? 'text-foreground' : 'text-muted-foreground hover:text-foreground/80'
            )} 
            type="button"
          >
            S&apos;inscrire
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex-1">
        {renderAuthContent()}
      </form>

      {authMode !== 'reset' && registrationStep === 'details' && (
        <div className="text-center mt-8">
          <p className="text-muted-foreground text-sm">
            {getToggleAuthModeText()}
            <button 
              type="button" 
              onClick={() => setAuthMode(getToggleAuthMode())} 
              className="cursor-pointer text-primary font-semibold hover:text-primary/80 transition-colors"
            >
              {getToggleAuthModeButtonText()}
            </button>
          </p>
        </div>
      )}
    </dialog>
  );
}
