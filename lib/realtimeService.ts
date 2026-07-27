/**
 * @file realtimeService.ts
 * @description Supabase Realtime subscription helpers for DevConnect.
 *
 * Provides a unified service object for all real-time features:
 *  - **Messages**: Listens for new rows on the `messages` table filtered by
 *    `conversation_id` using `postgres_changes`.
 *  - **Typing indicators**: Uses Supabase Broadcast channels so participants
 *    see when the other person is typing.
 *  - **Presence**: Tracks which users are currently online using Supabase Presence.
 *  - **Notifications**: Listens for new rows on the `notifications` table filtered
 *    by `user_id`.
 *
 * ## Usage Pattern
 * Each subscription method returns either a `RealtimeChannel` (to call `.unsubscribe()`)
 * or an object with the channel + a helper function. Always clean up subscriptions
 * in `useEffect` return callbacks to prevent memory leaks:
 *
 * ```ts
 * useEffect(() => {
 *   const channel = realtimeService.subscribeToMessages(convId, onMessage)
 *   return () => { channel.unsubscribe() }
 * }, [convId])
 * ```
 */

import { supabase } from './supabase'

export const realtimeService = {
  /**
   * Subscribes to new messages in a specific conversation.
   *
   * Opens a `postgres_changes` listener on the `messages` table filtered by
   * `conversation_id`. The callback is invoked with the new message row
   * whenever a participant sends a message.
   *
   * @param conversationId - The UUID of the conversation to watch.
   * @param onNewMessage   - Callback invoked with the newly inserted message row.
   * @returns              The Supabase `RealtimeChannel` — call `.unsubscribe()` to clean up.
   */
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

  /**
   * Subscribes to typing indicator broadcasts in a conversation.
   *
   * Uses Supabase Broadcast (not postgres_changes) because typing events are
   * ephemeral and don't need to be persisted to the database. This keeps
   * the messages table uncluttered and reduces write load.
   *
   * @param conversationId - The UUID of the conversation to watch.
   * @param onTyping       - Callback invoked with the typing user's `{ id, username }`.
   * @returns An object with:
   *   - `channel`     — The underlying `RealtimeChannel` for cleanup.
   *   - `sendTyping`  — Function to broadcast that the current user is typing.
   */
  subscribeToTyping(conversationId: string, onTyping: (user: any) => void) {
    const channel = supabase.channel(`typing:${conversationId}`)
    channel
      .on('broadcast', { event: 'typing' }, (payload) => onTyping(payload.payload))
      .subscribe()

    return {
      channel,
      /**
       * Broadcasts a typing event to all subscribers of this conversation.
       * Call this on every keystroke (debounced) to show the typing indicator.
       *
       * @param user - The currently authenticated user's `{ id, username }`.
       */
      sendTyping(user: { id: string; username: string }) {
        channel.send({
          type: 'broadcast',
          event: 'typing',
          payload: user,
        })
      },
    }
  },

  /**
   * Tracks and syncs online user presence for a channel.
   *
   * Uses Supabase Presence to maintain a shared state of which users are
   * currently connected to a channel. Automatically publishes the current
   * user's presence data when the channel is subscribed, and fires `onSync`
   * whenever any user joins or leaves.
   *
   * @param channelName - Arbitrary channel name (e.g., `"lobby"`, `"community:react"`).
   * @param user        - The current user's identity and optional avatar.
   * @param onSync      - Callback invoked with the full presence state map on every change.
   *                      The state shape is `{ [userId]: [{ online_at, user }] }`.
   * @returns           The `RealtimeChannel` — call `.unsubscribe()` to clean up.
   */
  subscribeToPresence(channelName: string, user: { id: string; username: string; avatarUrl?: string }, onSync: (state: any) => void) {
    const channel = supabase.channel(channelName, {
      config: { presence: { key: user.id } },
    })

    channel
      .on('presence', { event: 'sync' }, () => {
        // Deliver the full merged presence state to the caller
        onSync(channel.presenceState())
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          // Publish this user's presence so others can see them online
          await channel.track({
            online_at: new Date().toISOString(),
            user,
          })
        }
      })

    return channel
  },

  /**
   * Subscribes to new notifications for a specific user.
   *
   * Opens a `postgres_changes` listener on the `notifications` table filtered
   * by `user_id`. The callback fires whenever a new notification row is inserted,
   * enabling real-time badge counts and notification toasts without polling.
   *
   * @param userId         - The UUID of the user to watch notifications for.
   * @param onNotification - Callback invoked with the newly inserted notification row.
   * @returns              The Supabase `RealtimeChannel` — call `.unsubscribe()` to clean up.
   */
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
