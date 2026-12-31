'use client';

import { Mail } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { useAuthUser } from '@/lib/auth/use-auth-user';

/** E-posta taslağında ziyaretçinin adı geçtiği için tarayıcıda oluşur. */
export function FooterMailLink({ email }: { email: string }) {
  const t = useTranslations('Footer.Mail');
  const { user } = useAuthUser();
  const subject = t('subject');
  const body = t('body', {
    auth: user ? `İsmim ${user.name}` : 'Daha giriş yapmadım.',
  });

  return (
    <a
      href={`mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`}
      className="flex items-center gap-2 text-muted-foreground hover:text-teal-600 dark:hover:text-teal-400"
    >
      <Mail className="h-4 w-4 shrink-0" />
      {email}
    </a>
  );
}
