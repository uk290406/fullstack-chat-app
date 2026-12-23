import { useEffect, useRef } from "react";
import { useAuthStore } from "../store/useAuthStore";
import { useChatStore } from "../store/useChatStore";
import ChatHeader from "./chatHeader";
import MessageInput from "./MessageInput";

const formatMessageTime = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
};

const ChatContainer = () => {
  const {
    messages,
    getMessages,
    isMessagesLoading,
    selectedUser,
    subscribeToMessages,
    unsubscribeFromMessages,
  } = useChatStore();
  const { authUser } = useAuthStore();
  const messageEndRef = useRef(null);

  useEffect(() => {
    if (!selectedUser?._id) return;

    getMessages(selectedUser._id);
    subscribeToMessages();
    return unsubscribeFromMessages;
  }, [
    selectedUser?._id,
    getMessages,
    subscribeToMessages,
    unsubscribeFromMessages,
  ]);

  useEffect(() => {
    if (messageEndRef.current) {
      messageEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  if (!selectedUser) return null;

  return (
    <section className="flex min-w-0 flex-1 flex-col overflow-hidden bg-base-100">
      <ChatHeader />

      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {isMessagesLoading ? (
          <p className="text-center text-sm text-base-content/60">Loading messages...</p>
        ) : messages.length === 0 ? (
          <p className="text-center text-sm text-base-content/60">
            Start the conversation with {selectedUser.fullname || selectedUser.fullName || "this contact"}.
          </p>
        ) : (
          messages.map((message) => {
            const isSentByCurrentUser =
              String(message.senderId) === String(authUser?._id);

            return (
              <div
                key={message._id}
                className={`chat ${isSentByCurrentUser ? "chat-end" : "chat-start"}`}
              >
                <div className="chat-image avatar">
                  <div className="size-10 rounded-full border border-base-300">
                    <img
                      src={
                        isSentByCurrentUser
                          ? authUser?.profilepic || authUser?.profilePic || "/image.png"
                          : selectedUser.profilepic || selectedUser.profilePic || "/image.png"
                      }
                      alt="Profile"
                    />
                  </div>
                </div>
                <div className="chat-header mb-1">
                  <time className="ml-1 text-xs opacity-50">
                    {formatMessageTime(message.createdAt)}
                  </time>
                </div>
                <div className="chat-bubble flex flex-col">
                  {message.image && (
                    <img
                      src={message.image}
                      alt="Attachment"
                      className="mb-2 rounded-md sm:max-w-[200px]"
                    />
                  )}
                  {message.text && <p className="break-words">{message.text}</p>}
                </div>
              </div>
            );
          })
        )}
        <div ref={messageEndRef} />
      </div>

      <MessageInput />
    </section>
  );
};
export default ChatContainer;