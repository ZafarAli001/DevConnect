import { supabase } from './supabase'

export const realtimeService = {
  subscribeToMessages(conversationId: string, onNewMessage: (payload: any) => void) {
    return supabase
      .channel(`chat:${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => onNewMessage(payload.new)
      )
      .subscribe()
  },

  subscribeToTyping(conversationId: string, onTyping: (user: any) => void) {
    const channel = supabase.channel(`typing:${conversationId}`)
    channel
      .on('broadcast', { event: 'typing' }, (payload) => onTyping(payload.payload))
      .subscribe()

    return {
      channel,
      sendTyping(user: { id: string; username: string }) {
        channel.send({
          type: 'broadcast',
          event: 'typing',
          payload: user,
        })
      },
    }
  },

  subscribeToPresence(channelName: string, user: { id: string; username: string; avatarUrl?: string }, onSync: (state: any) => void) {
    const channel = supabase.channel(channelName, {
      config: { presence: { key: user.id } },
    })

    channel
      .on('presence', { event: 'sync' }, () => {
        onSync(channel.presenceState())
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await channel.track({
            online_at: new Date().toISOString(),
            user,
          })
        }
      })

    return channel
  },

  subscribeToNotifications(userId: string, onNotification: (notification: any) => void) {
    return supabase
      .channel(`notifications:${userId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${userId}`,
        },
        (payload) => onNotification(payload.new)
      )
      .subscribe()
  },
}
