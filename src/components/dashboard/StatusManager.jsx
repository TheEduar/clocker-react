// src/components/dashboard/StatusManager.jsx
import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { useMyStatus } from "../../contexts/MyStatusContext";
import CurrentStatus from "./CurrentStatus";
import StatusButtons from "./StatusButtons";
import Card from "../common/Card";
import ConfirmationBox from "../common/ConfirmationBox";
import { getStatusConfig } from "../layout/statusConfig";
import { staggerContainer, fadeInUp, STAGGER } from "../common/animations";

const managerContainer = staggerContainer(STAGGER);

const CLOSED_CONFIRM = {
  isOpen: false,
  pendingStatus: null,
  title: "",
  description: "",
  variant: "blue",
  icon: null,
  confirmText: "Yes",
};

const buildConfirmation = (status) => {
  const config = getStatusConfig(status);
  const {
    description = `You are about to change your status to ${config.label}.`,
    action = "Yes, change",
  } = config.confirm ?? {};

  return {
    isOpen: true,
    pendingStatus: status,
    title: `Switch to ${config.label}?`,
    icon: config.icon,
    confirmIcon: config.icon,
    description,
    variant: status,
    confirmText: action,
  };
};

const StatusManager = () => {
  const { status, lastUpdate, isUpdating, changeStatus } = useMyStatus();
  const [confirmModal, setConfirmModal] = useState(CLOSED_CONFIRM);

  const closeConfirmation = useCallback(
    () => setConfirmModal((prev) => ({ ...prev, isOpen: false })),
    [],
  );

  // Every change asks for confirmation first, so nobody switches by mistake.
  const handleSelect = (newStatus) =>
    setConfirmModal(buildConfirmation(newStatus));

  // Keep the dialog open while the change is in flight; close only once the
  // server accepts it, so a rejected change stays on screen to retry.
  const handleConfirm = async () => {
    const ok = await changeStatus(confirmModal.pendingStatus);
    if (ok) closeConfirmation();
  };

  return (
    <motion.div
      className="flex flex-col gap-6"
      initial="hidden"
      animate="visible"
      variants={managerContainer}
    >
      <motion.div variants={fadeInUp}>
        <Card>
          <CurrentStatus status={status} lastUpdate={lastUpdate} />
        </Card>
      </motion.div>
      <motion.div variants={fadeInUp}>
        <Card>
          <StatusButtons
            currentStatus={status}
            onStatusChange={handleSelect}
            loading={isUpdating}
          />
        </Card>
      </motion.div>
      <ConfirmationBox
        isOpen={confirmModal.isOpen}
        title={confirmModal.title}
        icon={confirmModal.icon}
        confirmIcon={confirmModal.confirmIcon}
        description={confirmModal.description}
        variant={confirmModal.variant}
        confirmText={confirmModal.confirmText}
        cancelText="Cancel"
        onConfirm={handleConfirm}
        onClose={closeConfirmation}
        loading={isUpdating}
      />
    </motion.div>
  );
};

export default StatusManager;
