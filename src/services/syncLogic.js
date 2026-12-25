import { normalizeFavoriteIds } from '../hooks/useFavorites.js';
import { normalizeChatMessages } from '../hooks/useChatHistory.js';

export const mergeFavoriteIds = (localFavorites, cloudFavorites) => {
  return normalizeFavoriteIds([...(cloudFavorites || []), ...(localFavorites || [])]);
};

const isUuid = (value) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    String(value || ''),
  );

export const mergeChatMessages = (localMessages, cloudMessages) => {
  const merged = new Map();
  for (const message of [...(cloudMessages || []), ...(localMessages || [])]) {
    if (!message) continue;
    // UUID ids are reliable. Older numeric/local ids might collide across
    // devices, so fall back to the message content + timestamp there.
    const key = isUuid(message.id)
      ? `id:${message.id}`
      : `legacy:${message.timestamp}|${message.isUser ? 'u' : 'a'}|${message.text}`;
    merged.set(key, message);
  }
  return normalizeChatMessages(
    [...merged.values()].sort((a, b) => (Number(a.timestamp) || 0) - (Number(b.timestamp) || 0)),
  );
};

// Decide what to do when a session starts. A first login merges guest data
// into the cloud. Later logins trust the cloud unless this device has local
// edits made after its last successful sync.
export const decideSyncAction = ({
  knownUser,
  localUpdatedAt,
  syncedAt,
  cloudExists,
}) => {
  if (!cloudExists) return 'upload-local';
  if (!knownUser) return 'merge-and-upload';
  if ((Number(localUpdatedAt) || 0) > (Number(syncedAt) || 0)) return 'upload-local';
  return 'adopt-cloud';
};
