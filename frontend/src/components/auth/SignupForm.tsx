import React, { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { motion } from 'motion/react';
import { useAuth } from '../../contexts/AuthContext';
import { UserRole } from '../../lib/supabase';
import { Eye, EyeOff, Users, Loader2 } from 'lucide-react';
import { GlassInput } from '../../app/components/ui/glass-input';
import { GlassButton } from '../../app/components/ui/glass-button';
import { Label } from '../../app/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../app/components/ui/select';
import { Separator } from '../../app/components/ui/separator';
import { Logo } from '../../app/components/brand/Logo';

interface SignupFormData {
  email: string;
  password: string;
  confirmPassword: string;
  displayName: string;
  role: UserRole;
  isCreatingFamily: boolean;
  familyId?: string;
}

export function SignupForm({ onSuccess }: { onSuccess?: () => void }) {
  const { signUp } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    control,
    setValue,
    formState: { errors },
  } = useForm<SignupFormData>({
    defaultValues: {
      isCreatingFamily: true,
      familyId: '',
      role: undefined,
    },
  });

  // Session Persistence
  useEffect(() => {
    const saved = sessionStorage.getItem('signup_form_data');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        Object.entries(parsed).forEach(([key, value]) => {
          // Don't restore passwords for security
          if (key !== 'password' && key !== 'confirmPassword') {
            setValue(key as any, value);
          }
        });
      } catch (e) {
        console.error('Failed to parse saved form data', e);
      }
    }
  }, [setValue]);

  useEffect(() => {
    const subscription = watch((value) => {
      // Don't save passwords
      const { password, confirmPassword, ...toSave } = value;
      sessionStorage.setItem('signup_form_data', JSON.stringify(toSave));
    });
    return () => subscription.unsubscribe();
  }, [watch]);

  const password = watch('password');

  const onSubmit = async (data: SignupFormData) => {
    setIsSubmitting(true);
    setError(null);

    try {
      // If familyId is provided, we are NOT creating a new family
      const isCreatingFamily = !data.familyId;

      const result = await signUp(data.email, data.password, {
        displayName: data.displayName,
        role: data.role,
        isCreatingFamily: isCreatingFamily,
        familyUnitId: data.familyId,
        preferences: {
          theme: 'light',
          notifications: {
            email: true,
            push: false,
          },
        },
      });

      if (result.success) {
        sessionStorage.removeItem('signup_form_data');
        onSuccess?.();
      } else {
        setError(result.error || 'Signup failed');
      }
    } catch (err: any) {
      console.error('Signup error:', err);
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClasses = "bg-zinc-50/80 dark:bg-zinc-900/80 border-zinc-200 dark:border-zinc-800 focus:bg-white dark:focus:bg-black";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full max-w-xl mx-auto"
    >
      <div className="bg-white/95 dark:bg-zinc-950/95 backdrop-blur-md border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-2xl p-8 relative overflow-hidden">
        {/* Decorative background elements - made more subtle */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative mb-8 text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800 mb-4 shadow-sm"
          >
            <Logo className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
          </motion.div>
          <h2 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">
            Join Timeless Love
          </h2>
          <p className="mt-2 text-zinc-600 dark:text-zinc-400">
            Create your family's digital sanctuary
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 relative">
          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-600 dark:text-red-400 text-sm flex items-center gap-2"
            >
              <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
              {error}
            </motion.div>
          )}

          <div className="grid gap-6">
            {/* Personal Info Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                <Users className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>Personal Details</span>
              </div>
              <Separator className="bg-zinc-200 dark:bg-zinc-800" />
              
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="displayName" className="text-zinc-700 dark:text-zinc-300">Full Name</Label>
                  <GlassInput
                    id="displayName"
                    placeholder="Jane Doe"
                    className={inputClasses}
                    error={!!errors.displayName}
                    {...register('displayName', {
                      required: 'Name is required',
                      minLength: { value: 2, message: 'Min 2 characters' },
                    })}
                  />
                  {errors.displayName && (
                    <p className="text-xs text-red-500">{errors.displayName.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email" className="text-zinc-700 dark:text-zinc-300">Email Address</Label>
                  <GlassInput
                    id="email"
                    type="email"
                    placeholder="jane@example.com"
                    className={inputClasses}
                    error={!!errors.email}
                    {...register('email', {
                      required: 'Email is required',
                      pattern: {
                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: 'Invalid email',
                      },
                    })}
                  />
                  {errors.email && (
                    <p className="text-xs text-red-500">{errors.email.message}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Role & Family Section */}
            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="role" className="text-zinc-700 dark:text-zinc-300">Your Role</Label>
                  <Controller
                    control={control}
                    name="role"
                    rules={{ required: 'Please select a role' }}
                    render={({ field }) => (
                      <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger className={`${inputClasses} ${errors.role ? "border-red-500" : ""}`}>
                          <SelectValue placeholder="Select role" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="adult">Adult (Parent/Guardian)</SelectItem>
                          <SelectItem value="teen">Teen</SelectItem>
                          <SelectItem value="grandparent">Grandparent</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.role && (
                    <p className="text-xs text-red-500">{errors.role.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="familyId" className="text-zinc-700 dark:text-zinc-300">Family ID (Optional)</Label>
                  <GlassInput
                    id="familyId"
                    placeholder="Enter ID to join..."
                    className={inputClasses}
                    {...register('familyId')}
                  />
                  <p className="text-[10px] text-zinc-500">
                    Leave blank to create a new family.
                  </p>
                </div>
              </div>
            </div>

            {/* Security Section */}
            <div className="space-y-4">
               <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                <EyeOff className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>Security</span>
              </div>
              <Separator className="bg-zinc-200 dark:bg-zinc-800" />

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="password" className="text-zinc-700 dark:text-zinc-300">Password</Label>
                  <div className="relative">
                    <GlassInput
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      className={inputClasses}
                      error={!!errors.password}
                      {...register('password', {
                        required: 'Required',
                        minLength: { value: 8, message: 'Min 8 chars' },
                      })}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 transition-colors"
                      tabIndex={-1}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="text-xs text-red-500">{errors.password.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword" className="text-zinc-700 dark:text-zinc-300">Confirm Password</Label>
                  <div className="relative">
                    <GlassInput
                      id="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      className={inputClasses}
                      error={!!errors.confirmPassword}
                      {...register('confirmPassword', {
                        required: 'Required',
                        validate: (value) => value === password || 'Passwords do not match',
                      })}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 transition-colors"
                      tabIndex={-1}
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <p className="text-xs text-red-500">{errors.confirmPassword.message}</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <GlassButton
            type="submit"
            disabled={isSubmitting}
            className="w-full h-12 text-base font-semibold shadow-lg hover:shadow-xl hover:scale-[1.01] transition-all duration-300 bg-indigo-600 hover:bg-indigo-700 text-white border-none"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin mr-2" />
                Creating your account...
              </>
            ) : (
              'Create Account'
            )}
          </GlassButton>
        </form>
      </div>
    </motion.div>
  );
}