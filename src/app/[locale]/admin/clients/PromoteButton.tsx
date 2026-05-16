'use client';

import { useTransition } from 'react';
import { useTranslations } from 'next-intl';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';

export default function PromoteButton({ profileId }: { profileId: string }) {
  const t = useTranslations('admin');
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function promote() {
    startTransition(async () => {
      const supabase = createClient();
      await supabase.from('profiles').update({ role: 'admin' }).eq('id', profileId);
      toast.success(t('promoted'));
      router.refresh();
    });
  }

  return (
    <button
      onClick={promote}
      disabled={isPending}
      className="text-xs text-gold/50 hover:text-gold font-body transition-colors disabled:opacity-50"
    >
      {t('promoteToAdmin')}
    </button>
  );
}
