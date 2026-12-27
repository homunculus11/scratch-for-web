export function workspaceId(): string {
    // randomUUID requires a secure origin, but getRandomValues also works on LAN HTTP.
    return (
        crypto.randomUUID?.() ??
        Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
            byte.toString(16).padStart(2, "0"),
        ).join("")
    );
}
