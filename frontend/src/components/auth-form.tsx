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
} from 'lucide-react';
import { buildBackendUrl } from '@/lib/backend';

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

function isDigit(char: string): boolean {
  return char >= '0' && char <= '9';
}

function isLowercaseLetter(char: string): boolean {
  return char >= 'a' && char <= 'z';
}

function isUppercaseLetter(char: string): boolean {
  return char >= 'A' && char <= 'Z';
}

function isValidEmail(email: string): boolean {
  const trimmedEmail = email.trim();

  if (trimmedEmail.length < 3 || trimmedEmail.length > 254) return false;
  if (trimmedEmail.includes(' ')) return false;

  const atIndex = trimmedEmail.indexOf('@');
  const lastDotIndex = trimmedEmail.lastIndexOf('.');

  return (
    atIndex > 0 &&
    lastDotIndex > atIndex + 1 &&
    lastDotIndex < trimmedEmail.length - 1
  );
}

function isValidPhone(value: string): boolean {
  const trimmedValue = value.trim();

  return (
    trimmedValue.length > 0 &&
    [...trimmedValue].every((char) =>
      isDigit(char) ||
      char === '+' ||
      char === ' ' ||
      char === '-' ||
      char === '(' ||
      char === ')'
    )
  );
}

function isSixDigitCode(value: string): boolean {
  return value.length === 6 && [...value].every(isDigit);
}

function keepOnlyDigits(value: string): string {
  return [...value].filter(isDigit).join('');
}

function hasSpecialCharacter(password: string): boolean {
  const specialCharacters = '!@#$%^&*()_+-=[]{};\':"\\|,.<>/?';
  return [...password].some((char) => specialCharacters.includes(char));
}

const calculatePasswordStrength = (password: string) => {
  const characters = [...password];

  const requirements = {
    length: password.length >= 8,
    uppercase: characters.some(isUppercaseLetter),
    lowercase: characters.some(isLowercaseLetter),
    number: characters.some(isDigit),
    special: hasSpecialCharacter(password),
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
  const text = getPasswordStrengthText(score);

  return (
    <div className="mt-2 space-y-2">
      <div className="flex items-center gap-2">
        <div className="flex-1 bg-muted rounded-full h-2 overflow-hidden">
          <div
            className={`h-full ${colorClass} bg-current rounded-full`}
            style={{ width: `${(score / 5) * 100}%` }}
          />
        </div>
        <span className="text-xs text-muted-foreground min-w-15">{text}</span>
      </div>

      {feedback.length > 0 && (
        <div className="grid grid-cols-2 gap-1">
          {feedback.map((f) => (
            <div
              key={f}
              className="flex items-center gap-1 text-xs text-amber-500 dark:text-amber-400"
            >
              <AlertTriangle className="h-3 w-3" />
              <span>{f}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export function AuthForm({
  onSuccess,
  onClose,
  initialMode = 'login',
  className,
}: Readonly<AuthFormProps>) {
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
    if (savedEmail && authMode === 'login') {
      setFormData((p) => ({ ...p, email: savedEmail }));
    }
  }, [authMode]);

  React.useEffect(() => {
    if (!successMessage) return undefined;

    const timer = setTimeout(() => setSuccessMessage(''), 4000);
    return () => clearTimeout(timer);
  }, [successMessage]);

  const validateName = useCallback((v: string) => {
    if (authMode === 'signup' && !v.trim()) return 'Le nom est requis';
    return '';
  }, [authMode]);

  const validateEmail = useCallback((v: string) => {
    if (!v?.trim()) return "L'adresse e-mail est requise";
    if (!isValidEmail(v)) return 'Veuillez saisir une adresse e-mail valide';
    return '';
  }, []);

  const validatePassword = useCallback((v: string) => {
    if (!v) return 'Le mot de passe est requis';
    if (v.length < 8) return 'Le mot de passe doit contenir au moins 8 caractères';

    if (authMode === 'signup') {
      const strength = calculatePasswordStrength(v);
      if (strength.score < 3) return 'Le mot de passe est trop faible';
    }

    return '';
  }, [authMode]);

  const validateConfirmPassword = useCallback((v: string) => {
    if (authMode === 'signup' && v !== formData.password) {
      return 'Les mots de passe ne correspondent pas';
    }

    return '';
  }, [authMode, formData.password]);

  const validatePhone = useCallback((v: string) => {
    if (v && !isValidPhone(v)) return 'Veuillez saisir un numéro de téléphone valide';
    return '';
  }, []);

  const validateVerificationCode = useCallback((v: string) => {
    if (authMode === 'signup' && registrationStep === 'verification' && !isSixDigitCode(v)) {
      return 'Le code de vérification doit contenir 6 chiffres';
    }

    return '';
  }, [authMode, registrationStep]);

  const validateAgreeToTerms = useCallback((v: boolean) => {
    if (authMode === 'signup' && !v) return "Vous devez accepter les conditions d'utilisation";
    return '';
  }, [authMode]);

  const validateField = useCallback((field: keyof FormData, value: string | boolean) => {
    switch (field) {
      case 'name':
        return validateName(String(value));
      case 'email':
        return validateEmail(String(value));
      case 'password':
        return validatePassword(String(value));
      case 'confirmPassword':
        return validateConfirmPassword(String(value));
      case 'phone':
        return validatePhone(String(value));
      case 'accountType':
        return '';
      case 'verificationCode':
        return validateVerificationCode(String(value));
      case 'agreeToTerms':
        return validateAgreeToTerms(Boolean(value));
      default:
        return '';
    }
  }, [
    validateName,
    validateEmail,
    validatePassword,
    validateConfirmPassword,
    validatePhone,
    validateVerificationCode,
    validateAgreeToTerms,
  ]);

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

    fields.forEach((field) => {
      const err = validateField(field, formData[field]);
      if (err) newErrors[field as string] = err;
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [authMode, registrationStep, formData, validateField]);

  const handleLoginSubmit = async () => {
    const normalizedEmail = formData.email.trim().toLowerCase();

    const res = await fetch(buildBackendUrl('/api/auth/login'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        email: normalizedEmail,
        password: formData.password,
      }),
    });

    const payload = await res.json().catch(() => ({}));

    if (!res.ok) {
      throw new Error(
        typeof payload?.message === 'string'
          ? payload.message
          : 'Erreur de connexion.'
      );
    }

    localStorage.setItem('userEmail', normalizedEmail);
    sessionStorage.setItem('userEmail', normalizedEmail);

    setSuccessMessage('Connexion réussie');
    onSuccess?.({ email: normalizedEmail });
  };

  const handleSignupDetailsSubmit = async () => {
    const normalizedEmail = formData.email.trim().toLowerCase();

    const res = await fetch(buildBackendUrl('/api/auth/register'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        email: normalizedEmail,
        password: formData.password,
        name: formData.name,
      }),
    });

    const payload = await res.json().catch(() => ({}));

    if (!res.ok) {
      throw new Error(
        typeof payload?.message === 'string'
          ? payload.message
          : 'Erreur lors de la création du compte.'
      );
    }

    const loginRes = await fetch(buildBackendUrl('/api/auth/login'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        email: normalizedEmail,
        password: formData.password,
      }),
    });

    const loginPayload = await loginRes.json().catch(() => ({}));

    if (!loginRes.ok) {
      throw new Error(
        typeof loginPayload?.message === 'string'
          ? loginPayload.message
          : 'Compte créé mais connexion automatique impossible.'
      );
    }

    localStorage.setItem('userEmail', normalizedEmail);
    sessionStorage.setItem('userEmail', normalizedEmail);

    setRegistrationStep('complete');
    setSuccessMessage('Compte créé avec succès !');
    onSuccess?.({ email: normalizedEmail, name: formData.name });
  };

  const handleResetSubmit = async () => {
    await new Promise((resolve) => setTimeout(resolve, 700));
    setSuccessMessage('E-mail de réinitialisation envoyé !');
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
      } else if (authMode === 'reset') {
        await handleResetSubmit();
      }
    } catch (err) {
      if (err instanceof Error) {
        setErrors({ general: err.message });
      } else {
        setErrors({ general: "Échec de l'authentification. Veuillez réessayer." });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const submitLabel = authMode === 'login' ? 'Se connecter' : 'Créer un compte';

  const getAuthTitle = (): string => {
    if (authMode === 'login') return 'Bienvenue';
    if (authMode === 'reset') return 'Réinitialiser le mot de passe';
    return 'Créer un compte';
  };

  const getAuthDescription = (): string => {
    if (authMode === 'login') return 'Connectez-vous à votre compte';
    if (authMode === 'reset') return "Récupérez l'accès à votre compte";
    return 'Créez un nouveau compte';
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
    <div className="space-y-4">
      <div className="text-center mb-6">
        <KeyRound className="h-12 w-12 text-primary mx-auto mb-3" />
        <h3 className="text-xl font-semibold mb-2">Récupération du mot de passe</h3>
        <p className="text-muted-foreground text-sm">
          Entrez votre adresse e-mail et nous vous enverrons un lien pour réinitialiser votre mot de passe.
        </p>
      </div>

      <div>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <input
            type="email"
            placeholder="Email"
            value={formData.email}
            onChange={(e) => handleInputChange('email', e.target.value)}
            onBlur={() => handleFieldBlur('email')}
            className={cn(
              'w-full pl-10 pr-4 py-3 bg-muted/50 border rounded-xl',
              errors.email ? 'border-destructive' : 'border-input'
            )}
            aria-label="Adresse e-mail"
            aria-describedby={errors.email ? 'email-error' : undefined}
          />
          {errors.email && (
            <p id="email-error" className="text-destructive text-xs mt-1 flex items-center gap-1">
              <AlertTriangle className="h-3 w-3" />
              {errors.email}
            </p>
          )}
        </div>
      </div>

      <button
        type="submit"
        disabled={isLoading || !formData.email}
        className={cn(
          'w-full bg-primary text-primary-foreground py-3 rounded-xl',
          'disabled:opacity-50 cursor-pointer'
        )}
      >
        <span className="flex items-center justify-center gap-2">
          {isLoading ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <>
              <KeyRound className="h-5 w-5" />
              Envoyer le lien
            </>
          )}
        </span>
      </button>

      <div className="text-center">
        <button
          type="button"
          onClick={() => setAuthMode('login')}
          className="text-muted-foreground text-sm"
        >
          Retour à la <span className="text-primary font-medium cursor-pointer">connexion</span>
        </button>
      </div>
    </div>
  );

  const renderVerificationForm = () => (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <Mail className="h-12 w-12 text-primary mx-auto mb-3" />
        <h3 className="text-xl font-semibold mb-2">Vérifiez votre e-mail</h3>
        <p className="text-muted-foreground text-sm">
          Nous avons envoyé un code à 6 chiffres à{' '}
          <span className="font-medium">{formData.email}</span>
        </p>
      </div>

      <div>
        <div className="relative">
          <input
            type="text"
            placeholder="Entrez le code à 6 chiffres"
            value={formData.verificationCode}
            onChange={(e) => {
              const value = keepOnlyDigits(e.target.value).slice(0, 6);
              handleInputChange('verificationCode', value);
            }}
            onBlur={() => handleFieldBlur('verificationCode')}
            className={cn(
              'w-full text-center py-3 px-4 bg-muted/50 border rounded-xl text-2xl font-mono',
              errors.verificationCode ? 'border-destructive' : 'border-input'
            )}
            maxLength={6}
            aria-label="Code de vérification"
            aria-describedby={errors.verificationCode ? 'code-error' : undefined}
          />

          {errors.verificationCode && (
            <p
              id="code-error"
              className="text-destructive text-xs mt-1 flex items-center gap-1 justify-center"
            >
              <AlertTriangle className="h-3 w-3" />
              {errors.verificationCode}
            </p>
          )}
        </div>
      </div>

      <button
        type="submit"
        disabled={isLoading || formData.verificationCode.length !== 6}
        className={cn(
          'w-full bg-primary text-primary-foreground py-3 rounded-xl cursor-pointer',
          'disabled:opacity-50'
        )}
      >
        <span className="flex items-center justify-center gap-2">
          {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Vérifier'}
        </span>
      </button>

      <div className="text-center">
        <button
          type="button"
          onClick={() => setRegistrationStep('details')}
          className="text-primary text-sm"
        >
          Retour
        </button>
      </div>
    </div>
  );

  const renderCompleteForm = () => (
    <div className="text-center space-y-6">
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 text-green-600">
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      </div>

      <div>
        <h3 className="text-2xl font-bold mb-2">Bienvenue !</h3>
        <p className="text-muted-foreground">Votre compte a été créé avec succès.</p>
      </div>

      <button
        onClick={() => {
          setAuthMode('login');
          setRegistrationStep('details');
          setSuccessMessage('');
          onClose?.();
        }}
        className={cn('w-full bg-primary text-primary-foreground py-3 rounded-xl cursor-pointer')}
      >
        Se connecter
      </button>
    </div>
  );

  const renderLoginSignupForm = () => (
    <div className="space-y-4">
      {authMode === 'signup' && (
        <div>
          <div className="relative">
            <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Votre nom"
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              onBlur={() => handleFieldBlur('name')}
              className={cn(
                'w-full pl-10 pr-4 py-3 bg-muted/50 border rounded-xl',
                errors.name ? 'border-destructive' : 'border-input'
              )}
              aria-label="Nom complet"
              aria-describedby={errors.name ? 'name-error' : undefined}
            />
            {errors.name && (
              <p id="name-error" className="text-destructive text-xs mt-1 flex items-center gap-1">
                <AlertTriangle className="h-3 w-3" />
                {errors.name}
              </p>
            )}
          </div>
        </div>
      )}

      <div>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <input
            type="email"
            placeholder="Email"
            value={formData.email}
            onChange={(e) => handleInputChange('email', e.target.value)}
            onBlur={() => handleFieldBlur('email')}
            className={cn(
              'w-full pl-10 pr-4 py-3 bg-muted/50 border rounded-xl',
              errors.email ? 'border-destructive' : 'border-input'
            )}
            aria-label="Adresse e-mail"
            aria-describedby={errors.email ? 'email-error' : undefined}
          />
          {errors.email && (
            <p id="email-error" className="text-destructive text-xs mt-1 flex items-center gap-1">
              <AlertTriangle className="h-3 w-3" />
              {errors.email}
            </p>
          )}
        </div>
      </div>

      <div>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <input
            type={showPassword ? 'text' : 'password'}
            placeholder="Mot de passe"
            value={formData.password}
            onChange={(e) => handleInputChange('password', e.target.value)}
            onBlur={() => handleFieldBlur('password')}
            className={cn(
              'w-full pl-10 pr-12 py-3 bg-muted/50 border rounded-xl',
              errors.password ? 'border-destructive' : 'border-input'
            )}
            aria-label="Mot de passe"
            aria-describedby={errors.password ? 'password-error' : undefined}
          />
          <button
            type="button"
            onClick={() => setShowPassword((s) => !s)}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground"
            aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
          >
            {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </button>

          {errors.password && (
            <p id="password-error" className="text-destructive text-xs mt-1 flex items-center gap-1">
              <AlertTriangle className="h-3 w-3" />
              {errors.password}
            </p>
          )}
        </div>

        {authMode === 'signup' && <PasswordStrengthIndicator password={formData.password} />}
      </div>

      <div className="flex items-center justify-between">
        {authMode === 'login' ? (
          <div className="flex justify-end w-full">
            <button
              type="button"
              onClick={() => setAuthMode('reset')}
              className="text-sm text-primary cursor-pointer"
            >
              Mot de passe oublié ?
            </button>
          </div>
        ) : (
          <div />
        )}
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className={cn(
          'w-full relative bg-primary text-primary-foreground py-3 rounded-xl',
          'disabled:opacity-50'
        )}
      >
        <span className="flex items-center justify-center gap-2 cursor-pointer">
          {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : submitLabel}
        </span>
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
        'p-6 w-full max-w-md mx-auto bg-card border border-border rounded-2xl shadow',
        className
      )}
      aria-labelledby="auth-title"
    >
      {successMessage && (
        <div className="mb-4 p-3 bg-green-500/20 border border-green-400/30 rounded-xl flex items-center gap-2">
          <svg className="h-4 w-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          <span className="text-green-700 text-sm">{successMessage}</span>
        </div>
      )}

      {errors.general && (
        <div className="mb-4 p-3 bg-destructive/20 border border-destructive/30 rounded-xl flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-destructive" />
          <span className="text-destructive text-sm">{errors.general}</span>
        </div>
      )}

      <div className="text-center mb-8">
        <h2 id="auth-title" className="text-2xl font-bold mb-2">
          {getAuthTitle()}
        </h2>
        <p className="text-muted-foreground">{getAuthDescription()}</p>
      </div>

      {authMode !== 'reset' && (
        <div className="flex bg-muted rounded-xl p-1 mb-6">
          <button
            onClick={() => setAuthMode('login')}
            className={cn(
              'flex-1 py-2 px-4 rounded-lg text-sm font-medium cursor-pointer',
              authMode === 'login'
                ? 'bg-background text-foreground'
                : 'text-muted-foreground'
            )}
            type="button"
          >
            Connexion
          </button>

          <button
            onClick={() => {
              setAuthMode('signup');
              setRegistrationStep('details');
            }}
            className={cn(
              'flex-1 py-2 px-4 rounded-lg text-sm font-medium cursor-pointer',
              authMode === 'signup'
                ? 'bg-background text-foreground'
                : 'text-muted-foreground'
            )}
            type="button"
          >
            S&apos;inscrire
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {renderAuthContent()}
      </form>

      {authMode !== 'reset' && registrationStep === 'details' && (
        <div className="text-center mt-6">
          <p className="text-muted-foreground text-sm">
            {getToggleAuthModeText()}
            <button
              type="button"
              onClick={() => setAuthMode(getToggleAuthMode())}
              className="text-primary font-medium cursor-pointer"
            >
              {getToggleAuthModeButtonText()}
            </button>
          </p>
        </div>
      )}
    </dialog>
  );
}