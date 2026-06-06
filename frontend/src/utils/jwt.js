/**
 * Decodes a JWT token payload on the client side without external dependencies.
 * @param {string} token - The raw JWT token string
 * @returns {object|null} - Decoded payload or null if invalid
 */
export function decodeToken(token) {
  if (!token) return null;
  try {
    const base64Url = token.split(".")[1];
    if (!base64Url) return null;
    
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      window
        .atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error("Failed to decode JWT token:", error);
    return null;
  }
}

/**
 * Decodes token and maps standard ASP.NET Core XML SOAP claims to friendly keys.
 * @param {string} token - The raw JWT token string
 * @returns {object|null} - User object with friendly keys or null
 */
export function parseUserFromToken(token) {
  const decoded = decodeToken(token);
  if (!decoded) return null;

  return {
    id: decoded["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"] || decoded.sub || decoded.nameid,
    email: decoded["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress"] || decoded.email,
    role: decoded["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"] || decoded.role || "student",
    exp: decoded.exp,
  };
}
