// src/components/events/meeting/RemoteVideoTile.jsx
import { memo } from "react";
import VideoTile from "./VideoTile";
import api from "../../../services/api";

const RemoteVideoTile = memo(
  ({ peer, isPinned, onTogglePin, isMainStage = false, isActiveSpeaker = false }) => {
    const name = peer.name || "Participant";
    return (
      <VideoTile
        stream={peer.stream}
        layoutId={`tile-${peer.socket_id}`}
        isVideoOff={peer.is_video_off}
        isSharing={peer.is_sharing}
        isAudioMuted={peer.is_audio_muted}
        isHost={peer.is_host}
        name={name}
        chipLabel={name}
        avatarSrc={api.getFileUrl(peer.profile_picture, peer.name)}
        avatarBorderClass="border-vgsdarkblue"
        sharingLabel="Screen"
        pinTargetId={peer.socket_id}
        isPinned={isPinned}
        onTogglePin={onTogglePin}
        isActiveSpeaker={isActiveSpeaker}
        isMainStage={isMainStage}
        connectionState={peer.connection_state || "connecting"}
      />
    );
  },
);

RemoteVideoTile.displayName = "RemoteVideoTile";

export default RemoteVideoTile;
