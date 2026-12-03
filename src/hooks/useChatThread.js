// src/hooks/useChatThread.js
import { useState, useEffect, useRef, useCallback } from "react";
import api from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import { useNotification } from "../contexts/NotificationContext";

// Builds the notification body for a message that arrives from another chat.
const previewText = (msg) => {
  if (msg.file_url) {
    if (msg.file_type?.startsWith("video/")) return "Video";
    if (msg.file_type?.startsWith("image/")) return "Photo";
    return `File: ${msg.file_name || "Attachment"}`;
  }
  return msg.message || "";
};

/**
 * Owns the chat thread: contact list, selected conversation, messages, the
 * realtime socket subscription, and the send/mute/delete actions. The UI stays
 * presentational and the socket echo is what appends your own sent messages.
 */
export const useChatThread = (token, currentUser, filters) => {
  const { socket } = useAuth();
  const { addNotification, updateMutedUsers } = useNotification();

  const [contacts, setContacts] = useState([]);
  const [selectedContact, setSelectedContact] = useState(null);
  const [messages, setMessages] = useState([]);
  const scrollRef = useRef();

  const loadContacts = useCallback(async () => {
    const res = await api.getChatList(token, filters);
    if (res.success) setContacts(res.contacts || []);
  }, [token, filters]);

  const loadMessages = useCallback(
    async (contactId) => {
      const res = await api.getMessages(token, contactId);
      if (res.success) setMessages(res.messages || []);
    },
    [token],
  );

  useEffect(() => {
    loadContacts();
  }, [loadContacts]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (contacts.length === 0) return;
    const mutedIds = contacts
      .filter((c) => c.is_muted === true)
      .map((c) => Number(c.id));
    updateMutedUsers(mutedIds);
  }, [contacts, updateMutedUsers]);

  useEffect(() => {
    if (selectedContact?.id) loadMessages(selectedContact.id);
  }, [selectedContact?.id, loadMessages]);

  useEffect(() => {
    if (!socket) return undefined;
    const handleNewMessage = (msg) => {
      const currentUserId = Number(currentUser?.user_id);
      const msgSenderId = Number(msg.sender_id);
      const selectedId = Number(selectedContact?.id);
      const isFromSelected =
        selectedContact &&
        (msgSenderId === selectedId || msgSenderId === currentUserId);

      if (isFromSelected) {
        setMessages((prev) => [...prev, msg]);
      } else if (msgSenderId !== currentUserId && msgSenderId !== 0) {
        addNotification(
          msg.sender_name || "New Message",
          previewText(msg),
          "chat",
          true,
          false,
          msg.sender_id,
        );
      }
      loadContacts();
    };
    socket.on("new_direct_message", handleNewMessage);
    return () => socket.off("new_direct_message", handleNewMessage);
  }, [socket, selectedContact, currentUser, addNotification, loadContacts]);

  const sendMessage = useCallback(
    async (text, file) => {
      if (!selectedContact) return false;
      const res = await api.sendChatMessage(token, selectedContact.id, text, file);
      if (!res.success) {
        addNotification(
          "Message not sent",
          res.error || "Please try again.",
          "error",
        );
      }
      return res.success;
    },
    [token, selectedContact, addNotification],
  );

  const toggleMute = useCallback(async () => {
    if (!selectedContact) return;
    const next = !selectedContact.is_muted;
    const res = await api.toggleMuteChat(token, selectedContact.id, next ? 1 : 0);
    if (res.success) {
      setSelectedContact((prev) => ({ ...prev, is_muted: next }));
      loadContacts();
    }
  }, [token, selectedContact, loadContacts]);

  const deleteChat = useCallback(async () => {
    if (!selectedContact) return;
    const res = await api.deleteChatConversation(token, selectedContact.id);
    if (res.success) {
      setSelectedContact(null);
      loadContacts();
    }
  }, [token, selectedContact, loadContacts]);

  return {
    contacts,
    selectedContact,
    setSelectedContact,
    messages,
    scrollRef,
    sendMessage,
    toggleMute,
    deleteChat,
  };
};
