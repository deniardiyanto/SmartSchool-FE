import api, { unwrap } from './api';

// Enum ClientType di BE: WEB = 1, MOBILE = 2. FE ini selalu web.
const CLIENT_TYPE_WEB = 1;

/** POST /auth/login -> { userId, username, fullName, role, clientType, token, expiresAt } */
export const login = ({ username, password }) =>
  api
    .post('/auth/login', { username, password, clientType: CLIENT_TYPE_WEB })
    .then(unwrap);
