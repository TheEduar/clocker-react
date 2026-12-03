// src/components/admin/ChatComposer.jsx
import { useState, useRef, useEffect, Suspense, lazy } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  faPaperPlane,
  faPaperclip,
  faTimes,
  faFaceSmile,
} from "@fortawesome/free-solid-svg-icons";
import Button from "../common/Button";
import Input from "../common/Input";
import Badge from "../common/Badge";
import LoadingFallback from "../common/LoadingFallback";

const EmojiPicker = lazy(() => import("emoji-picker-react"));

// onSend returns true when the server accepted the message, so we only clear
// the input and attachment on success.
const ChatComposer = ({ onSend }) => {
  const [newMessage, setNewMessage] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const fileInputRef = useRef();
  const emojiPickerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (emojiPickerRef.current && !emojiPickerRef.current.contains(event.target)) {
        setShowEmojiPicker(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const canSend = newMessage.trim() !== "" || Boolean(selectedFile);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canSend) return;
    const ok = await onSend(newMessage, selectedFile);
    if (ok) {
      setNewMessage("");
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <footer className="relative flex flex-col gap-1 border-t border-vgsgray/40 bg-vgswhite p-2">
      {showEmojiPicker && (
        <motion.div
          ref={emojiPickerRef}
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          className="absolute bottom-16 left-0 z-50 shadow-2xl"
        >
          <Suspense
            fallback={
              <LoadingFallback title="Emojis" message="Loading emojis…" height="350px" />
            }
          >
            <EmojiPicker
              onEmojiClick={(data) => setNewMessage((prev) => prev + data.emoji)}
              autoFocusSearch={false}
              emojiStyle="native"
              lazyLoadEmojis={true}
              skinTonesDisabled={true}
              theme="light"
              width="100%"
              height={350}
              searchPlaceholder="Search emoji"
              previewConfig={{ showPreview: false }}
              categories={[
                { name: "Favorites", category: "suggested" },
                { name: "Faces", category: "smileys_people" },
                { name: "Symbols", category: "symbols" },
              ]}
            />
          </Suspense>
        </motion.div>
      )}

      <AnimatePresence>
        {selectedFile && (
          <motion.div
            initial={{ opacity: 0, height: 0, y: 10 }}
            animate={{ opacity: 1, height: "auto", y: 0 }}
            exit={{ opacity: 0, height: 0, y: 10 }}
            className="overflow-hidden"
          >
            <div className="mb-1 flex items-center rounded-lg border border-vgsgray/30 bg-vgsgray/10 px-2 py-1">
              <Badge size="sm" variant="gray" icon={faPaperclip} className="mr-auto">
                {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)}MB)
              </Badge>
              <Button
                onClick={() => setSelectedFile(null)}
                variant="transparent"
                icon={faTimes}
                className="text-xs"
                aria-label="Remove attachment"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <Input
          type="file"
          ref={fileInputRef}
          className="hidden"
          fullWidth={false}
          onChange={(e) => setSelectedFile(e.target.files[0])}
        />
        <Button
          icon={faPaperclip}
          variant="gray"
          animation="shrink"
          onClick={() => fileInputRef.current.click()}
          className="text-xs"
          aria-label="Attach a file"
        />
        <div className="relative flex-1">
          <Input
            placeholder="Type a message"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            className="text-sm"
            icon={faFaceSmile}
            iconPosition="left"
            onIconClick={(e) => {
              e.preventDefault();
              setShowEmojiPicker((v) => !v);
            }}
          />
        </div>
        <Button
          type="submit"
          variant="blue"
          animation="shrink"
          icon={faPaperPlane}
          disabled={!canSend}
          className="text-xs"
          aria-label="Send message"
        />
      </form>
    </footer>
  );
};

export default ChatComposer;
