// src/components/events/meeting/LocalVideoTile.jsx
import { memo } from "react";
import VideoTile from "./VideoTile";
import api from "../../../services/api";

const LocalVideoTile = memo(
  ({
    localStream,
    isAudioMuted,
    isVideoOff,
    isScreenSharing,
    user,
    isHost,
    isPinned,
    onTogglePin,
    isActiveSpeaker = false,
    isMainStage = false,
  }) => (
    <VideoTile
      stream={localStream}
      layoutId="tile-local"
      mirror={!isScreenSharing}
      isVideoOff={isVideoOff}
      isSharing={isScreenSharing}
      isAudioMuted={isAudioMuted}
      isHost={isHost}
      name={user?.nombre ? `${user.nombre} (You)` : "You"}
      chipLabel="You"
      avatarSrc={api.getFileUrl(user?.profile_picture, user?.nombre)}
      avatarBorderClass="border-vgsred"
      sharingLabel="Your screen"
      pinTargetId="local"
      isPinned={isPinned}
      onTogglePin={onTogglePin}
      isActiveSpeaker={isActiveSpeaker}
      isMainStage={isMainStage}
    />
  ),
);

LocalVideoTile.displayName = "LocalVideoTile";

export default LocalVideoTile;
