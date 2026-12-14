// What any website can learn about a visitor without asking: the IP lookup
// (location, ISP, rough coordinates) plus what the browser hands over on its own.

const lower = (value) => (value == null ? "" : String(value).toLowerCase());

async function fetchJson(url, ms = 5000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), ms);
    try {
        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) throw new Error(`${res.status}`);
        return await res.json();
    } finally {
        clearTimeout(timer);
    }
}

/** IP, place, ISP and coordinates, from the first lookup service that answers. */
export async function lookupNetwork() {
    try {
        const d = await fetchJson("https://ipwho.is/");
        if (d && d.success !== false && d.ip) {
            return {
                ip: d.ip,
                city: d.city,
                region: d.region,
                country: d.country,
                isp: d.connection?.isp || d.connection?.org,
                lat: d.latitude,
                lon: d.longitude,
            };
        }
    } catch {
        /* try the next service */
    }
    try {
        const d = await fetchJson("https://ipapi.co/json/");
        if (d && !d.error && d.ip) {
            return {
                ip: d.ip,
                city: d.city,
                region: d.region,
                country: d.country_name,
                isp: d.org,
                lat: d.latitude,
                lon: d.longitude,
            };
        }
    } catch {
        /* no network details then */
    }
    return null;
}

function detectOs() {
    const platform = navigator.userAgentData?.platform;
    if (platform) return platform;
    const ua = navigator.userAgent;
    if (/windows/i.test(ua)) return "Windows";
    if (/iphone|ipad|ipod/i.test(ua)) return "iOS";
    if (/mac os/i.test(ua)) return "macOS";
    if (/android/i.test(ua)) return "Android";
    if (/cros/i.test(ua)) return "ChromeOS";
    if (/linux/i.test(ua)) return "Linux";
    return null;
}

function detectBrowser() {
    const brands = navigator.userAgentData?.brands;
    if (brands?.length) {
        const real = brands.find((b) => !/not.?a.?brand|chromium/i.test(b.brand))
            || brands.find((b) => /chromium/i.test(b.brand));
        if (real) return { name: real.brand.replace(/^google /i, ""), version: real.version };
    }
    const ua = navigator.userAgent;
    const tests = [
        ["Edge", /Edg\/(\d+)/],
        ["Opera", /OPR\/(\d+)/],
        ["Firefox", /Firefox\/(\d+)/],
        ["Chrome", /Chrome\/(\d+)/],
        ["Safari", /Version\/(\d+).*Safari/],
    ];
    for (const [name, re] of tests) {
        const m = ua.match(re);
        if (m) return { name, version: m[1] };
    }
    return null;
}

/** Everything the browser itself exposes, no permission prompt involved. */
export function readDevice() {
    const now = new Date();
    return {
        os: detectOs(),
        cores: navigator.hardwareConcurrency || null,
        memory: navigator.deviceMemory || null,
        browser: detectBrowser(),
        locale: navigator.language || null,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || null,
        time: now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
        connection: navigator.connection?.effectiveType || null,
    };
}

/** The buddy's answer, one sentence at a time. */
export function buildAnswer(net, dev) {
    const lines = [
        "before i answer that",
        "i looked at a few things while you were typing. you didn't give me any of them",
    ];

    if (net) {
        const place = [net.city, net.region, net.country].filter(Boolean).join(", ");
        if (place) lines.push(`you're from ${lower(place)}, or close enough`);
        if (net.lat != null && net.lon != null) {
            lines.push(`give or take, few kilometers near ${Number(net.lat).toFixed(2)}, ${Number(net.lon).toFixed(2)}`);
        }
        if (net.isp) lines.push(`${lower(net.isp)} is your provider`);
        if (net.ip) lines.push(`and every site you visit knows you as ${lower(net.ip)}`);
    }

    const hw = [];
    if (dev.cores) hw.push(`${dev.cores} cores`);
    if (dev.memory) hw.push(`${dev.memory}gb of ram`);
    if (dev.os) {
        lines.push(`you're on ${lower(dev.os)}${hw.length ? `, running ${hw.join(" and ")}` : ""}`);
    } else if (hw.length) {
        lines.push(`your machine is running ${hw.join(" and ")}`);
    }

    if (dev.browser) {
        lines.push(`${lower(dev.browser.name)} ${dev.browser.version} told me that${dev.locale ? `, and that you read in ${lower(dev.locale)}` : ""}`);
    }
    if (dev.timezone) {
        lines.push(`your clock is ${lower(dev.time)}, ${lower(dev.timezone)}`);
    }
    if (dev.connection) lines.push(`and you're getting ${lower(dev.connection)} speeds`);

    lines.push(
        "no popups, no \"allow\" button. it all came along with the page",
        "any site can read the same, so think twice before you click a strange link",
        "now, about what you asked",
        "i can't afford tokens to answer your questions right now :(",
    );
    return lines;
}
