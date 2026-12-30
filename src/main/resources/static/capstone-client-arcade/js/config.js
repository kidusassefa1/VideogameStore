// When Spring Boot serves this folder (http://localhost:8080/capstone-client-arcade/),
// the API is on the same origin. Opened from anywhere else (e.g. an editor's live
// server), fall back to the default backend address.
const servedByBackend = location.protocol.startsWith('http') && location.port === '8080';

export const API_BASE = servedByBackend ? '' : 'http://localhost:8080';

// Product images are shared with the classic frontend instead of duplicated. The URL is
// made absolute because CSS resolves url() in custom properties against the stylesheet.
export const IMAGE_BASE = new URL('../capstone-client-videogamestore/images/products/', document.baseURI).href;
