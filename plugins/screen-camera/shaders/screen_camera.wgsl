// Screen Camera: films the layer as if it were a real LCD monitor.
//
// Nothing is painted on: the picture is put on a panel with red, green and blue stripes, a
// camera with a lens looks at it, and a sensor with a Bayer pattern samples what arrives. The
// moire is what comes out when the two grids do not line up, so it swims when the camera moves,
// turns into visible stripes when it goes close, and goes away where the picture is out of focus.
//
//   linear    layer -> linear light
//   b1 b2 b3  the picture softened three times (out-of-focus samples, spill, desk reflection)
//   shoot     lens + panel + sensor
//   veil      light scattered in the lens (three radii), then grade, grain
//
// All lengths in the manifest are full-resolution layer pixels.

const PI: f32 = 3.14159265;
const TAPS: i32 = 44;

fn dims() -> vec2<f32> {
    let r = bae_rect_input();
    return vec2<f32>(r.max - r.min);
}
fn origin() -> vec2<f32> { return vec2<f32>(bae_rect_input().min); }

fn hash1(n: f32) -> f32 { return fract(sin(n * 127.1 + 11.7) * 43758.5453); }
fn hash2(p: vec2<f32>) -> f32 { return fract(sin(dot(p, vec2<f32>(127.1, 311.7))) * 43758.5453); }

// Smooth 1D value noise in -1..1, and three octaves of it: a hand that holds a camera.
fn wob(t: f32, seed: f32) -> f32 {
    let i = floor(t); let f = t - i;
    let u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
    return mix(hash1(i + seed * 17.3), hash1(i + 1.0 + seed * 17.3), u) * 2.0 - 1.0;
}
fn hand(t: f32, seed: f32) -> f32 {
    return 0.62 * wob(t * 0.55, seed) + 0.28 * wob(t * 1.7, seed + 3.0) + 0.10 * wob(t * 5.3, seed + 7.0);
}

// ---------------------------------------------------------------- linear + softened copies

@compute @workgroup_size(8, 8)
fn linear_pass(@builtin(global_invocation_id) id: vec3<u32>) {
    let p = bae_target_pixel(id);
    if (!bae_in_target(p)) { return; }
    let c = bae_load_input(p);
    bae_store(p, vec4<f32>(pow(max(c.rgb, vec3<f32>(0.0)), vec3<f32>(2.2)), c.a));
}

// 13-tap Gaussian, `step` pixels between taps.
fn g13(i: i32) -> f32 { let x = f32(i) / 2.6; return exp(-0.5 * x * x); }

@compute @workgroup_size(8, 8)
fn b1x(@builtin(global_invocation_id) id: vec3<u32>) {
    let p = bae_target_pixel(id); if (!bae_in_target(p)) { return; }
    var s = vec4<f32>(0.0); var w = 0.0;
    for (var i = -6; i <= 6; i++) { let g = g13(i); s += bae_load_lin(p + vec2<i32>(i, 0)) * g; w += g; }
    bae_store(p, s / w);
}
@compute @workgroup_size(8, 8)
fn b1y(@builtin(global_invocation_id) id: vec3<u32>) {
    let p = bae_target_pixel(id); if (!bae_in_target(p)) { return; }
    var s = vec4<f32>(0.0); var w = 0.0;
    for (var i = -6; i <= 6; i++) { let g = g13(i); s += bae_load_t1(p + vec2<i32>(0, i)) * g; w += g; }
    bae_store(p, s / w);
}
@compute @workgroup_size(8, 8)
fn b2x(@builtin(global_invocation_id) id: vec3<u32>) {
    let p = bae_target_pixel(id); if (!bae_in_target(p)) { return; }
    let st = 4;
    var s = vec4<f32>(0.0); var w = 0.0;
    for (var i = -6; i <= 6; i++) { let g = g13(i); s += bae_load_b1(p + vec2<i32>(i * st, 0)) * g; w += g; }
    bae_store(p, s / w);
}
@compute @workgroup_size(8, 8)
fn b2y(@builtin(global_invocation_id) id: vec3<u32>) {
    let p = bae_target_pixel(id); if (!bae_in_target(p)) { return; }
    let st = 4;
    var s = vec4<f32>(0.0); var w = 0.0;
    for (var i = -6; i <= 6; i++) { let g = g13(i); s += bae_load_t2(p + vec2<i32>(0, i * st)) * g; w += g; }
    bae_store(p, s / w);
}
@compute @workgroup_size(8, 8)
fn b3x(@builtin(global_invocation_id) id: vec3<u32>) {
    let p = bae_target_pixel(id); if (!bae_in_target(p)) { return; }
    let st = max(6, i32(round(dims().x / 3840.0 * 18.0)));
    var s = vec4<f32>(0.0); var w = 0.0;
    for (var i = -6; i <= 6; i++) { let g = g13(i); s += bae_load_b2(p + vec2<i32>(i * st, 0)) * g; w += g; }
    bae_store(p, s / w);
}
@compute @workgroup_size(8, 8)
fn b3y(@builtin(global_invocation_id) id: vec3<u32>) {
    let p = bae_target_pixel(id); if (!bae_in_target(p)) { return; }
    let st = max(6, i32(round(dims().x / 3840.0 * 18.0)));
    var s = vec4<f32>(0.0); var w = 0.0;
    for (var i = -6; i <= 6; i++) { let g = g13(i); s += bae_load_t3(p + vec2<i32>(0, i * st)) * g; w += g; }
    bae_store(p, s / w);
}

// ---------------------------------------------------------------- the camera

struct Cam { o: vec3<f32>, r: mat3x3<f32>, f: f32, zf: f32, c: vec2<f32> }

fn rot(yaw: f32, pitch: f32, roll: f32) -> mat3x3<f32> {
    let a = radians(yaw); let b = radians(pitch); let c = radians(roll);
    let ry = mat3x3<f32>(vec3<f32>(cos(a), 0.0, -sin(a)), vec3<f32>(0.0, 1.0, 0.0), vec3<f32>(sin(a), 0.0, cos(a)));
    let rx = mat3x3<f32>(vec3<f32>(1.0, 0.0, 0.0), vec3<f32>(0.0, cos(b), sin(b)), vec3<f32>(0.0, -sin(b), cos(b)));
    let rz = mat3x3<f32>(vec3<f32>(cos(c), sin(c), 0.0), vec3<f32>(-sin(c), cos(c), 0.0), vec3<f32>(0.0, 0.0, 1.0));
    return ry * rx * rz;
}

fn camera() -> Cam {
    let d = dims();
    let t = frame.time;
    let k = params.shake;
    var cam: Cam;
    let out_w = d.x;
    let wide = bae_scale(max(params.frame_width, 20.0));
    cam.f = 0.5 * out_w / tan(radians(clamp(params.fov, 4.0, 110.0)) * 0.5);
    cam.r = rot(params.yaw + 0.55 * k * hand(t, 1.0), params.pitch + 0.45 * k * hand(t, 2.0),
                params.roll + 0.30 * k * hand(t, 5.0));
    let dist = cam.f * wide / out_w;
    var aim = params.aim.xy;
    aim += vec2<f32>(hand(t + 9.0, 3.0), hand(t + 4.0, 4.0)) * k * wide * 0.0052;
    cam.o = vec3<f32>(aim, 0.0) - cam.r * vec3<f32>(0.0, 0.0, dist);
    let fwd = cam.r * vec3<f32>(0.0, 0.0, 1.0);
    let zf = dot(vec3<f32>(params.focus.xy, 0.0) - cam.o, fwd);
    cam.zf = max(zf * (1.0 + 0.01 * params.focus_shift + 0.0016 * k * hand(t * 1.4, 8.0)), 1.0);
    cam.c = origin() + d * 0.5;
    return cam;
}

// Output pixel -> point on the panel (xy) and its depth (z).
fn hit(cam: Cam, p: vec2<f32>) -> vec3<f32> {
    var q = p - cam.c;
    let rr = dot(q, q) / dot(cam.c - origin(), cam.c - origin());
    q *= 1.0 + 0.01 * params.distortion * rr;
    let d = cam.r * vec3<f32>(q, cam.f);
    let t = -cam.o.z / max(d.z, 1e-4);
    return vec3<f32>(cam.o.xy + t * d.xy, t * cam.f);
}

// ---------------------------------------------------------------- what stands in front of it

// The display a point belongs to: (min, max) in render pixels.
fn display(s: vec2<f32>) -> vec4<f32> {
    let o = origin(); let d = dims();
    if (params.screens < 2) { return vec4<f32>(o, o + d); }
    let gap = bae_scale(params.gap);
    let w = (d.x - gap) * 0.5;
    let h = w * 9.0 / 16.0;
    let y = o.y + (d.y - h) * 0.5;
    if (s.x < o.x + d.x * 0.5) { return vec4<f32>(o.x, y, o.x + w, y + h); }
    return vec4<f32>(o.x + d.x - w, y, o.x + d.x, y + h);
}

fn soft(s: vec2<f32>, foot: f32) -> vec3<f32> {
    // `foot` and the softened copies are both in render pixels, so a quarter-size preview is as sharp as it can be.
    let l = foot;
    let b1 = bae_sample_b1(s).rgb;
    if (l < 9.0) {
        let a = smoothstep(1.4, 3.2, l);
        if (a < 0.01) { return bae_sample_lin(s).rgb; }
        if (l < 3.2) { return mix(bae_sample_lin(s).rgb, b1, a); }
        return mix(b1, bae_sample_b2(s).rgb, smoothstep(3.2, 9.0, l) * 0.9);
    }
    return mix(bae_sample_b2(s).rgb, bae_sample_b3(s).rgb, smoothstep(9.0, 46.0, l));
}

// Light that leaves the point s. foot: how much of the panel one sample stands for.
fn radiance(s: vec2<f32>, foot: f32) -> vec4<f32> {
    let r = display(s);
    let inside = min(min(s.x - r.x, r.z - s.x), min(s.y - r.y, r.w - s.y));
    if (inside >= 0.0) {
        let lcd = max(bae_scale(params.lcd), 0.05);
        let u = s / lcd;
        let f = max(foot / lcd, 0.02);
        var x = u;
        if (f < 1.0) { let seam = floor(u + 0.5); x = seam + clamp((u - seam) / f, vec2<f32>(-0.5), vec2<f32>(0.5)); }
        let black = vec3<f32>(0.0034, 0.0040, 0.0056) * params.black;
        return vec4<f32>(soft(x * lcd, foot) + black, 1.0);
    }
    let out = -inside;
    let b = bae_scale(params.bezel);
    let edge = clamp(s, r.xy + 1.0, r.zw - 1.0);
    let near = bae_sample_b3(clamp(s, r.xy + bae_scale(60.0), r.zw - bae_scale(60.0))).rgb;
    if (out < b) {
        // A thin black frame: a hair of light at the inner lip, a brighter chamfer outside.
        let lip = exp(-out / max(b * 0.07, 0.3));
        let cham = exp(-pow((out - b * 0.93) / max(b * 0.05, 0.3), 2.0));
        let lit = 0.35 + 0.65 * clamp(0.5 - (s.y - (r.y + r.w) * 0.5) / (r.w - r.y), 0.0, 1.0);
        return vec4<f32>(vec3<f32>(0.0022) + near * (0.05 * lip) + vec3<f32>(0.030, 0.033, 0.040) * cham * lit + near * 0.03 * cham, 0.0);
    }
    // Wall behind, desk below: both only live from the light of the panel.
    let h = r.w - r.y;
    let desk = r.w + b + bae_scale(params.desk);
    let away = length(s - edge) / h;
    var c = vec3<f32>(0.0011, 0.0012, 0.0016) + near * 0.035 * exp(-away * 5.5);
    if (s.y > desk) {
        let dy = s.y - desk;
        let m = vec2<f32>(s.x, r.w - dy * 0.92);
        let g = mix(bae_sample_b2(m).rgb, bae_sample_b3(m).rgb, clamp(dy / (0.22 * h), 0.25, 1.0));
        let on = smoothstep(r.x - 40.0, r.x + 40.0, s.x) * (1.0 - smoothstep(r.z - 40.0, r.z + 40.0, s.x));
        c += g * 0.17 * exp(-dy / h * 2.4) * on;
        c += vec3<f32>(0.010, 0.011, 0.014) * exp(-dy / (0.004 * h));
    }
    return vec4<f32>(c, 0.0);
}

// ---------------------------------------------------------------- panel stripes seen by a photosite

// Integral of a periodic stripe of width w centred at c.
fn acc(x: f32, c: f32, w: f32) -> f32 {
    let y = x - (c - 0.5 * w);
    let i = floor(y);
    return i * w + min(y - i, w);
}
// Mean brightness of the stripes over [x - f/2, x + f/2], 1 on average.
fn stripe(x: f32, c: f32, w: f32, f: f32) -> f32 {
    let ff = max(f, 0.02);
    return (acc(x + 0.5 * ff, c, w) - acc(x - 0.5 * ff, c, w)) / (ff * w);
}
fn cell(u: vec2<f32>, ch: i32, f: vec2<f32>) -> f32 {
    let c = (f32(ch) + 0.5) / 3.0;
    return stripe(u.x, c, 0.27, f.x) * stripe(u.y, 0.5, 0.80, f.y);
}
// The value of colour ch at pixel p, interpolated from the photosites that have that filter.
fn sensor(u: vec2<f32>, ju: mat2x2<f32>, p: vec2<f32>, ch: i32, f: vec2<f32>) -> f32 {
    let plain = cell(u, ch, f);
    if (params.bayer <= 0.001) { return plain; }
    var off = vec2<f32>(0.0, 0.0);
    if (ch == 2) { off = vec2<f32>(1.0, 1.0); }
    var v = 0.0;
    if (ch == 1) {
        let i = floor(p);
        let green = ((i32(i.x) + i32(i.y)) & 1) == 1;
        if (green) { v = plain; }
        else {
            v = 0.25 * (cell(u + ju * vec2<f32>(1.0, 0.0), ch, f) + cell(u - ju * vec2<f32>(1.0, 0.0), ch, f)
                      + cell(u + ju * vec2<f32>(0.0, 1.0), ch, f) + cell(u - ju * vec2<f32>(0.0, 1.0), ch, f));
        }
    } else {
        let q = (p - 0.5 - off) * 0.5;
        let b = floor(q); let w = q - b;
        let d0 = (b * 2.0 + off + 0.5) - p;
        v = mix(mix(cell(u + ju * d0, ch, f), cell(u + ju * (d0 + vec2<f32>(2.0, 0.0)), ch, f), w.x),
                mix(cell(u + ju * (d0 + vec2<f32>(0.0, 2.0)), ch, f), cell(u + ju * (d0 + vec2<f32>(2.0, 2.0)), ch, f), w.x), w.y);
    }
    return mix(plain, v, params.bayer);
}

@compute @workgroup_size(8, 8)
fn shoot(@builtin(global_invocation_id) id: vec3<u32>) {
    let ip = bae_target_pixel(id);
    if (!bae_in_target(ip)) { return; }
    let p = vec2<f32>(ip) + 0.5;
    let cam = camera();
    let h0 = hit(cam, p);
    let hx = hit(cam, p + vec2<f32>(1.0, 0.0));
    let hy = hit(cam, p + vec2<f32>(0.0, 1.0));
    let j = mat2x2<f32>(hx.xy - h0.xy, hy.xy - h0.xy);
    let foot = sqrt(abs(determinant(j)));
    let out_w = dims().x;

    // Circle of confusion, radius in output pixels.
    let coc = min(params.aperture * out_w / 3840.0 * abs(1.0 - cam.zf / max(h0.z, 1.0)), out_w * 0.09);
    let smear = vec2<f32>(params.smear_x, params.smear_y) * bae_scale(1.0);
    let sm = length(smear) / max(foot, 1e-3);
    let blur = max(coc, sm * 0.5);
    let n = clamp(i32(4.0 + blur * 1.6), 4, TAPS);
    let ign = fract(52.9829189 * fract(dot(vec2<f32>(ip), vec2<f32>(0.06711056, 0.00583715)) + f32(frame.frame_index & 63) * 0.618));
    let each = foot * max(1.0, 1.35 * max(coc, sm * 0.18) / sqrt(f32(n)));
    let ca = params.chroma * 0.001 * (p - cam.c);

    var col = vec3<f32>(0.0); var panel = 0.0; var ws = 0.0;
    for (var i = 0; i < n; i++) {
        let fi = (f32(i) + 0.5) / f32(n);
        let a = 2.39996323 * f32(i) + ign * 6.2831853;
        let rad = sqrt(fi) * max(coc, 0.45);
        let e = vec2<f32>(cos(a), sin(a)) * rad;
        let k = fract(fi * 7.0 + ign) - 0.5;
        let s = h0.xy + j * e + smear * k;
        // A lens leaves a slightly brighter rim on its discs.
        let w = 1.0 + 0.55 * smoothstep(0.55, 1.0, sqrt(fi)) * smoothstep(3.0, 14.0, coc);
        var v = radiance(s, each);
        if (params.chroma > 0.01) {
            v.r = radiance(s + j * ca, each).r;
            v.b = radiance(s - j * ca, each).b;
        }
        col += v.rgb * w; panel += v.a * w; ws += w;
    }
    col /= ws; panel /= ws;

    // The stripes of the panel.
    let lcd = max(bae_scale(params.lcd), 0.05);
    let ju = mat2x2<f32>(j[0] / lcd, j[1] / lcd);
    let u = h0.xy / lcd;
    let foot_u = vec2<f32>(length(vec2<f32>(ju[0].x, ju[1].x)), length(vec2<f32>(ju[0].y, ju[1].y)));
    let lose = coc * 1.7 + sm * 0.8 + 0.12;
    let f = sqrt(foot_u * foot_u * (params.photosite * params.photosite + lose * lose));
    let m = vec3<f32>(sensor(u, ju, p, 0, f), sensor(u, ju, p, 1, f), sensor(u, ju, p, 2, f));
    let near_by = 1.0 - smoothstep(0.16, 0.45, max(foot_u.x, foot_u.y)); // stripes seen one by one
    let gain = mix(params.moire, params.stripes, near_by) * panel;
    col *= max(vec3<f32>(1.0) + (m - 1.0) * gain, vec3<f32>(0.0));

    // Seen from the side a panel gets darker and a little warmer.
    let dir = normalize(cam.r * vec3<f32>(p - cam.c, cam.f));
    let face = clamp(dir.z, 0.0, 1.0);
    col *= mix(vec3<f32>(1.0), pow(vec3<f32>(face), vec3<f32>(1.5, 1.8, 2.2)), panel);

    // A soft window mirrored in the matte front, and dust on it.
    let g = vec2<f32>(dir.x, dir.y) / max(dir.z, 0.2);
    let gp = g - vec2<f32>(params.glare_x, params.glare_y) * 0.01;
    let window = smoothstep(0.20, 0.0, abs(gp.x + gp.y * 0.35) - 0.10) * smoothstep(0.55, 0.0, abs(gp.y) - 0.10);
    let bars = 0.72 + 0.28 * smoothstep(0.0, 0.05, abs(gp.x + gp.y * 0.35 + 0.01) - 0.012);
    let glare = 0.01 * params.glare * window * bars * vec3<f32>(0.80, 0.90, 1.08);
    let cellw = bae_scale(150.0);
    let gc = floor(h0.xy / cellw);
    var dust = 0.0;
    for (var yy = -1; yy <= 1; yy++) { for (var xx = -1; xx <= 1; xx++) {
        let q = gc + vec2<f32>(f32(xx), f32(yy));
        let hh = hash2(q);
        if (hh < 0.42) {
            let at = (q + vec2<f32>(hash2(q + 3.1), hash2(q + 7.7))) * cellw;
            let size = bae_scale(0.45 + 1.1 * hash2(q + 1.9));
            let sg = sqrt(size * size + pow(foot * (0.5 + coc * 0.6), 2.0));
            let dd = (h0.xy - at) * vec2<f32>(1.0, 0.75 + 0.5 * hh);
            dust += exp(-0.5 * dot(dd, dd) / (sg * sg)) * size * size / (sg * sg);
        }
    } }
    col += (glare + dust * params.dust * (0.010 + 1.8 * glare)) * mix(0.25, 1.0, panel);
    col *= 1.0 - 0.35 * clamp(dust * params.dust, 0.0, 1.0) * panel;

    // Mains flicker against a rolling shutter: a faint band that climbs the frame.
    let yn = (p.y - origin().y) / dims().y;
    let band = sin(6.2831853 * (yn * 0.9 + frame.time * 0.37)) * 0.6 + sin(6.2831853 * (yn * 1.8 + frame.time * 0.74) + 1.0) * 0.4;
    col *= 1.0 + 0.01 * params.banding * band * panel;

    bae_store(ip, vec4<f32>(col * exp2(params.exposure), 1.0));
}

// ---------------------------------------------------------------- lens scatter, grade, grain

fn show(c: vec3<f32>) -> vec3<f32> { return pow(max(c, vec3<f32>(0.0)), vec3<f32>(1.0 / 2.2)); }

// Only what is bright enough scatters: 0.38 is taken off first.
@compute @workgroup_size(8, 8)
fn v1x(@builtin(global_invocation_id) id: vec3<u32>) {
    let p = bae_target_pixel(id); if (!bae_in_target(p)) { return; }
    let st = max(1, i32(round(dims().x / 1920.0 * 2.2)));
    var s = vec3<f32>(0.0); var w = 0.0;
    for (var i = -6; i <= 6; i++) { let g = g13(i); s += max(show(bae_load_shot(p + vec2<i32>(i * st, 0)).rgb) - 0.38, vec3<f32>(0.0)) * g; w += g; }
    bae_store(p, vec4<f32>(s / w, 1.0));
}
@compute @workgroup_size(8, 8)
fn v1y(@builtin(global_invocation_id) id: vec3<u32>) {
    let p = bae_target_pixel(id); if (!bae_in_target(p)) { return; }
    let st = max(1, i32(round(dims().x / 1920.0 * 2.2)));
    var s = vec3<f32>(0.0); var w = 0.0;
    for (var i = -6; i <= 6; i++) { let g = g13(i); s += bae_load_t4(p + vec2<i32>(0, i * st)).rgb * g; w += g; }
    bae_store(p, vec4<f32>(s / w, 1.0));
}
@compute @workgroup_size(8, 8)
fn v2x(@builtin(global_invocation_id) id: vec3<u32>) {
    let p = bae_target_pixel(id); if (!bae_in_target(p)) { return; }
    let st = max(1, i32(round(dims().x / 1920.0 * 6.6)));
    var s = vec3<f32>(0.0); var w = 0.0;
    for (var i = -6; i <= 6; i++) { let g = g13(i); s += bae_load_v1(p + vec2<i32>(i * st, 0)).rgb * g; w += g; }
    bae_store(p, vec4<f32>(s / w, 1.0));
}
@compute @workgroup_size(8, 8)
fn v2y(@builtin(global_invocation_id) id: vec3<u32>) {
    let p = bae_target_pixel(id); if (!bae_in_target(p)) { return; }
    let st = max(1, i32(round(dims().x / 1920.0 * 6.6)));
    var s = vec3<f32>(0.0); var w = 0.0;
    for (var i = -6; i <= 6; i++) { let g = g13(i); s += bae_load_t5(p + vec2<i32>(0, i * st)).rgb * g; w += g; }
    bae_store(p, vec4<f32>(s / w, 1.0));
}
@compute @workgroup_size(8, 8)
fn v3x(@builtin(global_invocation_id) id: vec3<u32>) {
    let p = bae_target_pixel(id); if (!bae_in_target(p)) { return; }
    let st = max(1, i32(round(dims().x / 1920.0 * 17.5)));
    var s = vec3<f32>(0.0); var w = 0.0;
    for (var i = -6; i <= 6; i++) { let g = g13(i); s += bae_load_v2(p + vec2<i32>(i * st, 0)).rgb * g; w += g; }
    bae_store(p, vec4<f32>(s / w, 1.0));
}

@compute @workgroup_size(8, 8)
fn develop(@builtin(global_invocation_id) id: vec3<u32>) {
    let ip = bae_target_pixel(id); if (!bae_in_target(ip)) { return; }
    let d = dims(); let p = vec2<f32>(ip) + 0.5;
    let st = max(1, i32(round(d.x / 1920.0 * 17.5)));
    var wide = vec3<f32>(0.0); var w = 0.0;
    for (var i = -6; i <= 6; i++) { let g = g13(i); wide += bae_load_t6(ip + vec2<i32>(0, i * st)).rgb * g; w += g; }
    wide /= w;
    var a = show(bae_load_shot(ip).rgb);
    a += params.glow * (0.119 * bae_load_v1(ip).rgb + 0.127 * bae_load_v2(ip).rgb + 0.091 * wide);
    // Highlights roll off, they are not cut.
    // Mostly by the brightest channel, so that orange stays orange; a little by each, so that
    // light still burns out to white.
    let s = a * 1.016;
    let each = s / sqrt(sqrt(1.0 + s * s * s * s));
    let top = max(max(s.r, s.g), max(s.b, 1e-4));
    let keep = s / sqrt(sqrt(1.0 + top * top * top * top));
    a = mix(keep, each, 0.22);
    let q = (p - origin() - 0.5 * d) / (0.5 * d.x);
    let vig = 1.0 - 0.01 * params.vignette * smoothstep(0.25, 1.30, length(q));
    a *= vig;
    // Grain two pixels wide, strongest in the middle tones.
    let cellp = floor(p / max(d.x / 1920.0, 1.0));
    let tt = f32(frame.frame_index % 997);
    let n = hash2(cellp + tt * 3.17) + hash2(cellp * 1.31 + tt * 5.71 + 19.0) - 1.0;
    let l = bae_luma(vec4<f32>(a, 1.0));
    a += n * 0.001 * params.grain * (0.35 + 2.2 * l * (1.0 - l) + 0.25);
    bae_store(ip, vec4<f32>(clamp(a, vec3<f32>(0.0), vec3<f32>(1.0)), 1.0));
}
