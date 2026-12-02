import api, { unwrap } from './api';

// Enum ClientType di BE: WEB = 1, MOBILE = 2.
export const CLIENT_TYPE = { WEB: 1, MOBILE: 2 };

/** POST /auth/login -> { userId, username, fullName, role, clientType, token, expiresAt } */
export const login = ({ username, password, clientType = CLIENT_TYPE.WEB }) =>
  api.post('/auth/login', { username, password, clientType }).then(unwrap);
