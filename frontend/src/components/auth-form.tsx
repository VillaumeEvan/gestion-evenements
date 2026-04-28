'use client';

import * as React from 'react';
import { useCallback, useState } from 'react';
import { useRouter } from 'next/navigation';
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

type AuthMode = 'login' | 'signup' | 'reset';
type RegistrationStep = 'details' | 'complete';
type ResetStep = 'email' | 'otp' | 'password';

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
  const router = useRouter();
  const [authMode, setAuthMode] = useState<AuthMode>(initialMode);
  const [registrationStep, setRegistrationStep] = useState<RegistrationStep>('details');
  const [resetStep, setResetStep] = useState<ResetStep>('email');
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [resetNewPassword, setResetNewPassword] = useState('');
  const [resetConfirmPassword, setResetConfirmPassword] = useState('');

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
    if (authMode === 'signup' && !isSixDigitCode(v)) {
      return 'Le code de vérification doit contenir 6 chiffres';
    }

    return '';
  }, [authMode]);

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

    if (authMode === 'reset') {
      if (resetStep === 'email') {
        const err = validateEmail(formData.email);
        if (err) newErrors.email = err;
      } else if (resetStep === 'otp') {
        if (!isSixDigitCode(resetCode)) newErrors.general = 'Le code doit contenir 6 chiffres';
      } else if (resetStep === 'password') {
        if (!resetNewPassword || resetNewPassword.length < 8) {
          newErrors.general = 'Le mot de passe doit contenir au moins 8 caractères';
        } else if (resetNewPassword !== resetConfirmPassword) {
          newErrors.general = 'Les mots de passe ne correspondent pas';
        }
      }
      setErrors(newErrors);
      return Object.keys(newErrors).length === 0;
    }

    const fields: (keyof FormData)[] = ['email', 'password'];
    if (authMode === 'signup') fields.push('name');

    fields.forEach((field) => {
      const err = validateField(field, formData[field]);
      if (err) newErrors[field as string] = err;
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [authMode, resetStep, resetCode, resetNewPassword, resetConfirmPassword, formData, validateField, validateEmail]);

  const handleLoginSubmit = async () => {
    const normalizedEmail = formData.email.trim().toLowerCase();

    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: normalizedEmail, password: formData.password }),
    });

    const payload = await res.json().catch(() => ({}));

    if (!res.ok) {
      throw new Error(
        typeof payload?.message === 'string' ? payload.message : 'Erreur de connexion.'
      );
    }

    onSuccess?.({ email: normalizedEmail, name: payload.name });
    router.push('/organisateur');
  };

  const handleSignupDetailsSubmit = async () => {
    const normalizedEmail = formData.email.trim().toLowerCase();

    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: normalizedEmail, password: formData.password, name: formData.name }),
    });

    const payload = await res.json().catch(() => ({}));

    if (!res.ok) {
      throw new Error(
        typeof payload?.message === 'string'
          ? payload.message
          : 'Erreur lors de la création du compte.'
      );
    }

    setFormData((p) => ({ ...p, password: '', confirmPassword: '' }));
    setAuthMode('login');
    setRegistrationStep('details');
    setSuccessMessage('Compte créé ! Connectez-vous.');
  };

  const handleResetSubmit = async () => {
    const normalizedEmail = formData.email.trim().toLowerCase();

    if (resetStep === 'email') {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: normalizedEmail }),
      });
      if (!res.ok) throw new Error('Impossible d\'envoyer le code. Vérifiez l\'adresse e-mail.');
      setResetStep('otp');
      setSuccessMessage('Code envoyé par e-mail !');
      return;
    }

    if (resetStep === 'otp') {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: normalizedEmail, code: resetCode }),
      });
      if (!res.ok) throw new Error('Code invalide ou expiré.');
      setResetStep('password');
      setSuccessMessage('Code validé !');
      return;
    }

    if (resetStep === 'password') {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: normalizedEmail, newPassword: resetNewPassword }),
      });
      if (!res.ok) throw new Error('Erreur lors de la réinitialisation.');
      setAuthMode('login');
      setResetStep('email');
      setResetCode('');
      setResetNewPassword('');
      setResetConfirmPassword('');
      setSuccessMessage('Mot de passe mis à jour ! Connectez-vous.');
    }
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

  const renderResetForm = () => {
    const stepLabels = ['E-mail', 'Code', 'Nouveau mot de passe'];
    const currentStepIndex = resetStep === 'email' ? 0 : resetStep === 'otp' ? 1 : 2;

    return (
      <div className="space-y-4">
        <div className="text-center mb-4">
          <KeyRound className="h-12 w-12 text-primary mx-auto mb-3" />
          <h3 className="text-xl font-semibold mb-1">Récupération du mot de passe</h3>
          <div className="flex justify-center gap-2 mt-2">
            {stepLabels.map((label, i) => (
              <div key={label} className="flex items-center gap-1">
                <div className={cn(
                  'w-6 h-6 rounded-full text-xs flex items-center justify-center font-bold',
                  i <= currentStepIndex ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                )}>
                  {i + 1}
                </div>
                {i < stepLabels.length - 1 && (
                  <div className={cn('w-6 h-0.5', i < currentStepIndex ? 'bg-primary' : 'bg-muted')} />
                )}
              </div>
            ))}
          </div>
        </div>

        {resetStep === 'email' && (
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <input
              type="email"
              placeholder="Votre adresse e-mail"
              value={formData.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              onBlur={() => handleFieldBlur('email')}
              className={cn(
                'w-full pl-10 pr-4 py-3 bg-muted/50 border rounded-xl',
                errors.email ? 'border-destructive' : 'border-input'
              )}
              aria-label="Adresse e-mail"
            />
            {errors.email && (
              <p className="text-destructive text-xs mt-1 flex items-center gap-1">
                <AlertTriangle className="h-3 w-3" />{errors.email}
              </p>
            )}
          </div>
        )}

        {resetStep === 'otp' && (
          <div>
            <p className="text-muted-foreground text-sm text-center mb-3">
              Code envoyé à <span className="font-medium">{formData.email}</span>
            </p>
            <input
              type="text"
              placeholder="Code à 6 chiffres"
              value={resetCode}
              onChange={(e) => setResetCode(keepOnlyDigits(e.target.value).slice(0, 6))}
              className="w-full text-center py-3 px-4 bg-muted/50 border border-input rounded-xl text-2xl font-mono"
              maxLength={6}
              aria-label="Code de vérification"
            />
          </div>
        )}

        {resetStep === 'password' && (
          <div className="space-y-3">
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <input
                type={showNewPassword ? 'text' : 'password'}
                placeholder="Nouveau mot de passe"
                value={resetNewPassword}
                onChange={(e) => setResetNewPassword(e.target.value)}
                className="w-full pl-10 pr-12 py-3 bg-muted/50 border border-input rounded-xl"
                aria-label="Nouveau mot de passe"
              />
              <button
                type="button"
                onClick={() => setShowNewPassword((s) => !s)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground"
              >
                {showNewPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
            <PasswordStrengthIndicator password={resetNewPassword} />
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <input
                type="password"
                placeholder="Confirmer le mot de passe"
                value={resetConfirmPassword}
                onChange={(e) => setResetConfirmPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-muted/50 border border-input rounded-xl"
                aria-label="Confirmer le mot de passe"
              />
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className={cn(
            'w-full bg-primary text-primary-foreground py-3 rounded-xl disabled:opacity-50 cursor-pointer'
          )}
        >
          <span className="flex items-center justify-center gap-2">
            {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : (
              resetStep === 'email' ? 'Envoyer le code' :
              resetStep === 'otp' ? 'Vérifier le code' :
              'Réinitialiser le mot de passe'
            )}
          </span>
        </button>

        <div className="text-center">
          <button
            type="button"
            onClick={() => {
              if (resetStep === 'otp') { setResetStep('email'); return; }
              if (resetStep === 'password') { setResetStep('otp'); return; }
              setAuthMode('login');
              setResetStep('email');
            }}
            className="text-muted-foreground text-sm"
          >
            {resetStep === 'email'
              ? <>Retour à la <span className="text-primary font-medium cursor-pointer">connexion</span></>
              : <span className="text-primary font-medium cursor-pointer">Étape précédente</span>
            }
          </button>
        </div>
      </div>
    );
  };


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
