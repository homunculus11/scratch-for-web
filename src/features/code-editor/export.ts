// ZIP stored entries: no third-party runtime and no lossy text/path
// conversion.
export const projectExport = (() => {
    const bytes = (text: string) => new TextEncoder().encode(text);
    // Compute the checksum stored in each ZIP entry header.
    function crc32(data: Uint8Array) {
        let crc = 0xffffffff;
        for (const byte of data) {
            crc ^= byte;
            for (let bit = 0; bit < 8; bit++)
                crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
        }
        return (crc ^ 0xffffffff) >>> 0;
    }

    // Build an uncompressed UTF-8 ZIP, including explicit empty
    // folders.
    function zip(
        files: { name: string; content: string }[],
        folders: string[],
    ) {
        const parts = [],
            directory = [];
        let offset = 0,
            centralSize = 0;
        for (const item of [
            ...folders.map((name) => ({ name: name + "/", content: "" })),
            ...files,
        ]) {
            const name = bytes(item.name),
                data = bytes(item.content),
                crc = crc32(data);
            const local = new Uint8Array(30 + name.length),
                view = new DataView(local.buffer);
            view.setUint32(0, 0x04034b50, true);
            view.setUint16(4, 20, true);
            view.setUint16(6, 0x800, true);
            view.setUint32(14, crc, true);
            view.setUint32(18, data.length, true);
            view.setUint32(22, data.length, true);
            view.setUint16(26, name.length, true);
            local.set(name, 30);
            const central = new Uint8Array(46 + name.length),
                cv = new DataView(central.buffer);
            cv.setUint32(0, 0x02014b50, true);
            cv.setUint16(4, 20, true);
            cv.setUint16(6, 20, true);
            cv.setUint16(8, 0x800, true);
            cv.setUint32(16, crc, true);
            cv.setUint32(20, data.length, true);
            cv.setUint32(24, data.length, true);
            cv.setUint16(28, name.length, true);
            cv.setUint32(42, offset, true);
            central.set(name, 46);
            parts.push(local, data);
            directory.push(central);
            offset += local.length + data.length;
            centralSize += central.length;
        }
        const end = new Uint8Array(22),
            ev = new DataView(end.buffer);
        ev.setUint32(0, 0x06054b50, true);
        ev.setUint16(8, directory.length, true);
        ev.setUint16(10, directory.length, true);
        ev.setUint32(12, centralSize, true);
        ev.setUint32(16, offset, true);
        return new Blob([...parts, ...directory, end], {
            type: "application/zip",
        });
    }

    // Trigger a browser download and release the temporary object URL
    // afterward.
    function download(blob: Blob, name: string) {
        const url = URL.createObjectURL(blob),
            link = document.createElement("a");
        link.href = url;
        link.download = name;
        link.hidden = true;
        document.body.append(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 10000);
    }

    return { zip, download };
})();
