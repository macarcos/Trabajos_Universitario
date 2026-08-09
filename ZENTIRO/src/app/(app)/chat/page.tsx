/**
 * Página del chat
 * Mensajería directa entre entrenador y estudiante conectados (entrenador_estudiante + mensajes)
 */

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { VistaChat } from '@/components/chat';
import { obtenerContactosChatAction } from '@/app/actions/chat';

interface ChatPageProps {
  searchParams: Promise<{ conv?: string }>;
}

export default async function ChatPage({ searchParams }: ChatPageProps) {
  const params = await searchParams;
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    redirect('/login');
  }

  const { contactos } = await obtenerContactosChatAction();

  return (
    <VistaChat
      conversaciones={contactos || []}
      conversacionInicial={params.conv}
      userId={user.id}
    />
  );
}

export const metadata = {
  title: 'Chat - Zentiro',
  description: 'Mensajes con tu entrenador',
};
