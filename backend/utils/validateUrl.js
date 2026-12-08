import dns from "dns/promises";
import net from "net";

// Check if an IP address is private or local (to prevent SSRF attacks)
const isPrivateIp = (ip) => {
  if (net.isIPv4(ip)) {
    const parts = ip.split(".").map(Number);
    const [a, b] = parts;

    if (a === 10) return true; // 10.0.0.0/8
    if (a === 127) return true; // 127.0.0.0/8 (loopback)
    if (a === 0) return true; // 0.0.0.0/8
    if (a === 169 && b === 254) return true; // 169.254.0.0/16 (link-local)
    if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
    if (a === 192 && b === 168) return true; // 192.168.0.0/16

    return false;
  }

  if (net.isIPv6(ip)) {
    const normalized = ip.toLowerCase();
    return (
      normalized === "::1" ||
      normalized === "::" ||
      normalized.startsWith("fc") ||
      normalized.startsWith("fd") ||
      normalized.startsWith("fe80")
    );
  }

  return false;
};

export const validateMonitorUrl = async (rawUrl) => {
  if (typeof rawUrl !== "string" || !rawUrl.trim()) {
    return { valid: false, message: "Invalid URL" };
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(rawUrl.trim());
  } catch {
    return { valid: false, message: "Invalid URL" };
  }

  if (!["http:", "https:"].includes(parsedUrl.protocol)) {
    return { valid: false, message: "Only HTTP and HTTPS URLs are allowed" };
  }

  const hostname = parsedUrl.hostname.toLowerCase();

  // Block localhost directly
  if (hostname === "localhost" || hostname.endsWith(".localhost")) {
    return { valid: false, message: "Localhost URLs are not allowed" };
  }

  // If hostname is already an IP address, check it directly
  if (net.isIP(hostname) && isPrivateIp(hostname)) {
    return { valid: false, message: "Private or local IP addresses are not allowed" };
  }

  // Resolve domain name (with short 2s timeout) and block if it points to a private/local IP
  try {
    const result = await Promise.race([
      dns.lookup(hostname),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error("DNS timeout")), 2000)
      ),
    ]);

    if (isPrivateIp(result.address)) {
      return { valid: false, message: "URL resolves to a private or local IP address" };
    }
  } catch {
    // Allow if DNS lookup is unavailable or times out (e.g. offline dev environment); worker will handle failures
  }

  return { valid: true, url: parsedUrl.toString() };
};
