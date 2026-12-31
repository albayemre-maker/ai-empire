/* AI Empire — Custom WebGL2 AAA PBR Rendering Engine (Zero External Dependencies)
 * Implements all 12+ visual pipeline features + Low/Medium/High quality presets + FPS telemetry:
 *  1. HDRI Image-Based Lighting (analytical studio sky/ceiling strips/bounce)
 *  2. PBR Cook-Torrance GGX materials (metallic/roughness workflow)
 *  3. Procedural Noise (multi-octave FBM micro-texture & plasma)
 *  4. Procedural Normal Mapping (screen-space dFdx/dFdy bump perturbation)
 *  5. Procedural Roughness Maps
 *  6. Ambient Occlusion & Contact Shadows
 *  7. Soft Directional Shadows (Shadow Map FBO + 9-tap PCF on Medium/High)
 *  8. Subsurface Scattering (wrap-diffuse + backlit transmission on coolant/plasma)
 *  9. Planar Reflection (mirrored floor FBO on High, HDRI specular fallback on Med/Low)
 * 10. Water / Coolant Caustics (animated dual-layer caustics in immersion pool)
 * 11. Fresnel Rim Light
 * 12. Volumetric Fog & Light Shafts + floating 3D dust motes
 * 13. Multi-pass HDR Emissive Bloom (threshold + separable Gaussian blur)
 * 14. ACES Filmic Tone Mapping + Vignette + Gamma
 * 15. LoL-inspired VFX shockwave pulses (dark backing, single primary shape, fast fade)
 */
(function (global) {
  "use strict";

  /* ==================== Minimal Mat4 / Vec3 Math ==================== */
  function mat4Create() {
    const m = new Float32Array(16);
    m[0] = m[5] = m[10] = m[15] = 1;
    return m;
  }

  function mat4Mul(out, a, b) {
    const a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3];
    const a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7];
    const a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11];
    const a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15];
    for (let i = 0; i < 4; i++) {
      const b0 = b[i * 4], b1 = b[i * 4 + 1], b2 = b[i * 4 + 2], b3 = b[i * 4 + 3];
      out[i * 4]     = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
      out[i * 4 + 1] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
      out[i * 4 + 2] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
      out[i * 4 + 3] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;
    }
    return out;
  }

  function mat4Perspective(out, fovRad, aspect, near, far) {
    const f = 1.0 / Math.tan(fovRad * 0.5);
    const nf = 1 / (near - far);
    out.fill(0);
    out[0] = f / aspect;
    out[5] = f;
    out[10] = (far + near) * nf;
    out[11] = -1;
    out[14] = 2 * far * near * nf;
    return out;
  }

  function mat4Ortho(out, l, r, b, t, n, f) {
    out.fill(0);
    out[0] = 2 / (r - l);
    out[5] = 2 / (t - b);
    out[10] = -2 / (f - n);
    out[12] = -(r + l) / (r - l);
    out[13] = -(t + b) / (t - b);
    out[14] = -(f + n) / (f - n);
    out[15] = 1;
    return out;
  }

  function mat4LookAt(out, eye, target, up) {
    let zx = eye[0] - target[0], zy = eye[1] - target[1], zz = eye[2] - target[2];
    let len = Math.hypot(zx, zy, zz) || 1;
    zx /= len; zy /= len; zz /= len;
    let xx = up[1] * zz - up[2] * zy;
    let xy = up[2] * zx - up[0] * zz;
    let xz = up[0] * zy - up[1] * zx;
    len = Math.hypot(xx, xy, xz) || 1;
    xx /= len; xy /= len; xz /= len;
    const yx = zy * xz - zz * xy;
    const yy = zz * xx - zx * xz;
    const yz = zx * xy - zy * xx;
    out[0] = xx; out[1] = yx; out[2] = zx; out[3] = 0;
    out[4] = xy; out[5] = yy; out[6] = zy; out[7] = 0;
    out[8] = xz; out[9] = yz; out[10] = zz; out[11] = 0;
    out[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
    out[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
    out[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
    out[15] = 1;
    return out;
  }

  function mat4TRS(pos, rot, scale) {
    const m = mat4Create();
    const cx = Math.cos(rot[0]), sx = Math.sin(rot[0]);
    const cy = Math.cos(rot[1]), sy = Math.sin(rot[1]);
    const cz = Math.cos(rot[2]), sz = Math.sin(rot[2]);
    // R = Ry * Rx * Rz
    const r00 = cy * cz + sy * sx * sz;
    const r01 = cz * sy * sx - cy * sz;
    const r02 = cx * sy;
    const r10 = cx * sz;
    const r11 = cx * cz;
    const r12 = -sx;
    const r20 = cy * sx * sz - cz * sy;
    const r21 = cy * cz * sx + sy * sz;
    const r22 = cy * cx;
    m[0] = r00 * scale[0]; m[1] = r10 * scale[0]; m[2] = r20 * scale[0];
    m[4] = r01 * scale[1]; m[5] = r11 * scale[1]; m[6] = r21 * scale[1];
    m[8] = r02 * scale[2]; m[9] = r12 * scale[2]; m[10] = r22 * scale[2];
    m[12] = pos[0]; m[13] = pos[1]; m[14] = pos[2];
    return m;
  }

  /* ==================== Procedural Geometry Builders ==================== */
  function buildBox(w, h, d) {
    const hw = w * 0.5, hh = h * 0.5, hd = d * 0.5;
    const faces = [
      { n: [0, 0, 1],  v: [[-hw, -hh, hd], [hw, -hh, hd], [hw, hh, hd], [-hw, hh, hd]] },
      { n: [0, 0, -1], v: [[hw, -hh, -hd], [-hw, -hh, -hd], [-hw, hh, -hd], [hw, hh, -hd]] },
      { n: [0, 1, 0],  v: [[-hw, hh, hd], [hw, hh, hd], [hw, hh, -hd], [-hw, hh, -hd]] },
      { n: [0, -1, 0], v: [[-hw, -hh, -hd], [hw, -hh, -hd], [hw, -hh, hd], [-hw, -hh, hd]] },
      { n: [1, 0, 0],  v: [[hw, -hh, hd], [hw, -hh, -hd], [hw, hh, -hd], [hw, hh, hd]] },
      { n: [-1, 0, 0], v: [[-hw, -hh, -hd], [-hw, -hh, hd], [-hw, hh, hd], [-hw, hh, -hd]] }
    ];
    const pos = [], nor = [], uv = [], idx = [];
    const uvs = [[0, 0], [1, 0], [1, 1], [0, 1]];
    faces.forEach((f, fi) => {
      const base = fi * 4;
      for (let i = 0; i < 4; i++) {
        pos.push(f.v[i][0], f.v[i][1], f.v[i][2]);
        nor.push(f.n[0], f.n[1], f.n[2]);
        uv.push(uvs[i][0], uvs[i][1]);
      }
      idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    });
    return { pos: new Float32Array(pos), nor: new Float32Array(nor), uv: new Float32Array(uv), idx: new Uint16Array(idx) };
  }

  function buildCylinder(rTop, rBot, h, segs) {
    const pos = [], nor = [], uv = [], idx = [];
    const hh = h * 0.5;
    const slope = (rBot - rTop) / h;
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const a = u * Math.PI * 2;
      const c = Math.cos(a), s = Math.sin(a);
      const nl = Math.hypot(c, slope, s) || 1;
      const nx = c / nl, ny = slope / nl, nz = s / nl;
      pos.push(c * rBot, -hh, s * rBot); nor.push(nx, ny, nz); uv.push(u, 0);
      pos.push(c * rTop,  hh, s * rTop); nor.push(nx, ny, nz); uv.push(u, 1);
    }
    for (let i = 0; i < segs; i++) {
      const b = i * 2;
      idx.push(b, b + 2, b + 3, b, b + 3, b + 1);
    }
    // Top cap
    const topCenter = pos.length / 3;
    pos.push(0, hh, 0); nor.push(0, 1, 0); uv.push(0.5, 0.5);
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const c = Math.cos(a), s = Math.sin(a);
      pos.push(c * rTop, hh, s * rTop); nor.push(0, 1, 0); uv.push(0.5 + c * 0.5, 0.5 + s * 0.5);
    }
    for (let i = 0; i < segs; i++) idx.push(topCenter, topCenter + 1 + i + 1, topCenter + 1 + i);
    // Bottom cap
    const botCenter = pos.length / 3;
    pos.push(0, -hh, 0); nor.push(0, -1, 0); uv.push(0.5, 0.5);
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const c = Math.cos(a), s = Math.sin(a);
      pos.push(c * rBot, -hh, s * rBot); nor.push(0, -1, 0); uv.push(0.5 + c * 0.5, 0.5 + s * 0.5);
    }
    for (let i = 0; i < segs; i++) idx.push(botCenter, botCenter + 1 + i, botCenter + 1 + i + 1);

    return { pos: new Float32Array(pos), nor: new Float32Array(nor), uv: new Float32Array(uv), idx: new Uint16Array(idx) };
  }

  function buildSphere(r, lat, lon) {
    const pos = [], nor = [], uv = [], idx = [];
    for (let y = 0; y <= lat; y++) {
      const v = y / lat;
      const phi = v * Math.PI;
      const sp = Math.sin(phi), cp = Math.cos(phi);
      for (let x = 0; x <= lon; x++) {
        const u = x / lon;
        const th = u * Math.PI * 2;
        const nx = sp * Math.cos(th), ny = cp, nz = sp * Math.sin(th);
        pos.push(nx * r, ny * r, nz * r);
        nor.push(nx, ny, nz);
        uv.push(u, v);
      }
    }
    const stride = lon + 1;
    for (let y = 0; y < lat; y++) {
      for (let x = 0; x < lon; x++) {
        const a = y * stride + x;
        const b = a + stride;
        idx.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
    return { pos: new Float32Array(pos), nor: new Float32Array(nor), uv: new Float32Array(uv), idx: new Uint16Array(idx) };
  }

  function buildTorus(R, r, segMaj, segMin) {
    const pos = [], nor = [], uv = [], idx = [];
    for (let j = 0; j <= segMaj; j++) {
      const u = j / segMaj;
      const phi = u * Math.PI * 2;
      const cp = Math.cos(phi), sp = Math.sin(phi);
      for (let i = 0; i <= segMin; i++) {
        const v = i / segMin;
        const th = v * Math.PI * 2;
        const ct = Math.cos(th), st = Math.sin(th);
        const rr = R + r * ct;
        pos.push(rr * cp, r * st, rr * sp);
        nor.push(ct * cp, st, ct * sp);
        uv.push(u, v);
      }
    }
    const stride = segMin + 1;
    for (let j = 0; j < segMaj; j++) {
      for (let i = 0; i < segMin; i++) {
        const a = j * stride + i;
        const b = a + stride;
        idx.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
    return { pos: new Float32Array(pos), nor: new Float32Array(nor), uv: new Float32Array(uv), idx: new Uint16Array(idx) };
  }

  function buildDisc(r, segs) {
    const pos = [0, 0, 0], nor = [0, 1, 0], uv = [0.5, 0.5], idx = [];
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const c = Math.cos(a), s = Math.sin(a);
      pos.push(c * r, 0, s * r);
      nor.push(0, 1, 0);
      uv.push(0.5 + c * 0.5, 0.5 + s * 0.5);
    }
    for (let i = 0; i < segs; i++) idx.push(0, i + 2, i + 1);
    return { pos: new Float32Array(pos), nor: new Float32Array(nor), uv: new Float32Array(uv), idx: new Uint16Array(idx) };
  }

  function buildOpenCone(rTop, rBot, h, segs) {
    const pos = [], nor = [], uv = [], idx = [];
    const hh = h * 0.5;
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const a = u * Math.PI * 2;
      const c = Math.cos(a), s = Math.sin(a);
      pos.push(c * rBot, -hh, s * rBot); nor.push(c, 0.3, s); uv.push(u, 0);
      pos.push(c * rTop,  hh, s * rTop); nor.push(c, 0.3, s); uv.push(u, 1);
    }
    for (let i = 0; i < segs; i++) {
      const b = i * 2;
      idx.push(b, b + 2, b + 3, b, b + 3, b + 1);
    }
    return { pos: new Float32Array(pos), nor: new Float32Array(nor), uv: new Float32Array(uv), idx: new Uint16Array(idx) };
  }

  /* ==================== GLSL 300 es Shaders ==================== */
  const SHADOW_VS = `#version 300 es
  precision highp float;
  layout(location = 0) in vec3 aPos;
  uniform mat4 uLightVP;
  uniform mat4 uModel;
  void main() {
    gl_Position = uLightVP * uModel * vec4(aPos, 1.0);
  }`;

  const SHADOW_FS = `#version 300 es
  precision highp float;
  void main() {}`;

  const PBR_VS = `#version 300 es
  precision highp float;
  layout(location = 0) in vec3 aPos;
  layout(location = 1) in vec3 aNormal;
  layout(location = 2) in vec2 aUV;

  uniform mat4 uVP;
  uniform mat4 uModel;
  uniform mat4 uLightVP;
  uniform float uMirror;

  out vec3 vWorldPos;
  out vec3 vNormal;
  out vec2 vUV;
  out vec4 vLightPos;

  void main() {
    vec4 wp = uModel * vec4(aPos, 1.0);
    vec3 wn = normalize(mat3(uModel) * aNormal);
    if (uMirror > 0.5) {
      wp.y = -wp.y;
      wn.y = -wn.y;
    }
    vWorldPos = wp.xyz;
    vNormal = wn;
    vUV = aUV;
    vLightPos = uLightVP * vec4(wp.xyz, 1.0);
    gl_Position = uVP * wp;
  }`;

  const PBR_FS = `#version 300 es
  precision highp float;

  in vec3 vWorldPos;
  in vec3 vNormal;
  in vec2 vUV;
  in vec4 vLightPos;

  uniform vec3 uCamPos;
  uniform vec3 uLightDir;
  uniform vec3 uLightColor;
  uniform vec3 uAlbedo;
  uniform vec3 uEmissive;
  uniform float uMetallic;
  uniform float uRoughness;
  uniform float uSSS;
  uniform int uMatType;     // 0=metal/std, 1=floor, 2=water/coolant, 3=serverLED, 4=plasma/core, 5=vfxRing
  uniform float uTime;
  uniform float uMirror;
  uniform float uUseShadows;
  uniform float uUsePlanarRefl;
  uniform float uQuality;   // 0=low, 1=med, 2=high
  uniform vec2 uViewport;
  uniform sampler2D uShadowMap;
  uniform sampler2D uReflMap;

  // Dynamic contact occlusion pedestals (central pool + 9 machine pads)
  uniform vec4 uPads[10];   // xyz = center, w = radius (0 if inactive)
  // Click / Milestone shockwave on floor
  uniform vec4 uPulse;      // xz = center, y = radius, w = strength

  out vec4 fragColor;

  const float PI = 3.14159265359;

  /* 01. Procedural Noise */
  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise2(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 3; i++) {
      v += a * noise2(p);
      p = p * 2.07 + vec2(13.1, 7.7);
      a *= 0.5;
    }
    return v;
  }

  /* 08. Animated Water / Coolant Caustics */
  float caustics(vec2 uv, float t) {
    vec2 p1 = uv * 3.8 + vec2(t * 0.45, -t * 0.35);
    vec2 p2 = uv * 4.9 + vec2(-t * 0.38, t * 0.42);
    float n1 = sin(p1.x + sin(p1.y * 1.4 + t)) * cos(p1.y + cos(p1.x * 1.3 - t));
    float n2 = sin(p2.x - cos(p2.y * 1.5 - t)) * cos(p2.y + sin(p2.x * 1.2 + t));
    float c = 1.0 - abs(n1 + n2) * 0.55;
    return pow(clamp(c, 0.0, 1.0), 4.5);
  }

  /* Analytical HDRI Environment (Studio Skylight + Warm Overhead Light Strips + Horizon) */
  vec3 sampleHDRI(vec3 dir, float rough) {
    vec3 d = normalize(dir);
    float y = clamp(d.y, -1.0, 1.0);
    vec3 zenith = vec3(0.06, 0.12, 0.22);
    vec3 horizon = vec3(0.14, 0.21, 0.30);
    vec3 ground = vec3(0.04, 0.05, 0.07);
    vec3 col = y >= 0.0 ? mix(horizon, zenith, pow(y, 0.65)) : mix(horizon * 0.45, ground, pow(-y, 0.5));

    // Crisp warm overhead industrial ceiling light strips
    float strip1 = smoothstep(0.92 - rough * 0.22, 0.99, abs(dot(d, normalize(vec3(0.45, 0.85, 0.25)))));
    float strip2 = smoothstep(0.93 - rough * 0.22, 0.99, abs(dot(d, normalize(vec3(-0.5, 0.8, -0.3)))));
    float cyanRim = smoothstep(0.88 - rough * 0.25, 0.99, dot(d, normalize(vec3(-0.6, 0.35, 0.72))));
    float sharp = mix(1.0, 0.25, rough);
    col += vec3(2.8, 2.35, 1.75) * strip1 * sharp;
    col += vec3(1.6, 1.9, 2.4) * strip2 * sharp * 0.75;
    col += vec3(0.35, 1.45, 1.85) * cyanRim * sharp * 0.8;
    return col;
  }

  /* 05. Soft Directional Shadows (9-tap PCF) */
  float calcShadow(vec4 lp, vec3 N, vec3 L) {
    if (uUseShadows < 0.5) return 1.0;
    vec3 proj = lp.xyz / lp.w * 0.5 + 0.5;
    if (proj.z > 1.0 || proj.x < 0.0 || proj.x > 1.0 || proj.y < 0.0 || proj.y > 1.0) return 1.0;
    float bias = max(0.004 * (1.0 - dot(N, L)), 0.0012);
    vec2 texel = 1.0 / vec2(textureSize(uShadowMap, 0));
    float shadow = 0.0;
    if (uQuality > 1.5) {
      for (int x = -1; x <= 1; x++) {
        for (int y = -1; y <= 1; y++) {
          float pcfDepth = texture(uShadowMap, proj.xy + vec2(x, y) * texel * 1.4).r;
          shadow += (proj.z - bias > pcfDepth) ? 0.22 : 1.0;
        }
      }
      return shadow / 9.0;
    } else {
      float pcfDepth = texture(uShadowMap, proj.xy).r;
      return (proj.z - bias > pcfDepth) ? 0.28 : 1.0;
    }
  }

  /* Cook-Torrance GGX helpers */
  float D_GGX(float NdotH, float rough) {
    float a = rough * rough;
    float a2 = a * a;
    float d = NdotH * NdotH * (a2 - 1.0) + 1.0;
    return a2 / max(PI * d * d, 0.0001);
  }
  float G_Schlick(float NdotV, float rough) {
    float k = (rough + 1.0);
    k = (k * k) / 8.0;
    return NdotV / (NdotV * (1.0 - k) + k);
  }
  vec3 F_Schlick(float cosT, vec3 F0) {
    return F0 + (1.0 - F0) * pow(clamp(1.0 - cosT, 0.0, 1.0), 5.0);
  }

  void main() {
    // Reflection pass clip plane: discard geometry below y = 0
    if (uMirror > 0.5 && vWorldPos.y > 0.02) discard;

    // VFX shockwave ring (LoL Principle: dark contrast backing + crisp bright ring)
    if (uMatType == 5) {
      float r = length(vUV - 0.5) * 2.0;
      float ring = smoothstep(0.62, 0.78, r) * (1.0 - smoothstep(0.84, 0.98, r));
      float darkBack = smoothstep(0.50, 0.64, r) * (1.0 - smoothstep(0.92, 1.0, r));
      if (darkBack < 0.02) discard;
      vec3 col = mix(vec3(0.02, 0.03, 0.05), uEmissive * 2.6, ring);
      float alpha = clamp(darkBack * uRoughness, 0.0, 1.0); // uRoughness carries ring opacity
      fragColor = vec4(col, alpha);
      return;
    }

    vec3 N = normalize(vNormal);
    vec3 V = normalize(uCamPos - vWorldPos);
    vec3 L = normalize(uLightDir);

    vec3 albedo = uAlbedo;
    vec3 emissive = uEmissive;
    float metallic = uMetallic;
    float roughness = uRoughness;

    /* 01 & 02 & 03: Procedural Noise + Screen-space Normal Mapping + Roughness Map */
    float micro = 0.0;
    if (uMatType == 1) {
      // Industrial hexagonal/tiled concrete-slate facility floor
      vec2 fp = vWorldPos.xz * 0.55;
      vec2 grid = abs(fract(fp - 0.5) - 0.5) / fwidth(fp);
      float seam = 1.0 - min(min(grid.x, grid.y), 1.0);
      float n = fbm(vWorldPos.xz * 0.8);
      albedo *= mix(0.86, 1.12, n) * (1.0 - seam * 0.35);
      roughness = clamp(roughness + (n - 0.5) * 0.24 + seam * 0.28, 0.08, 0.92);
      micro = (n - 0.5) * 0.35 - seam * 0.6;

      // Recessed circular immersion channel ring accent around center
      float distC = length(vWorldPos.xz);
      float ringLine = smoothstep(0.09, 0.0, abs(distC - 2.35)) + smoothstep(0.07, 0.0, abs(distC - 5.95));
      emissive += vec3(0.08, 0.52, 0.72) * ringLine * 0.75;

      // Active shockwave pulse ripple across floor
      if (uPulse.w > 0.01) {
        float dp = length(vWorldPos.xz - uPulse.xz);
        float wave = smoothstep(0.32, 0.0, abs(dp - uPulse.y));
        emissive += vec3(1.6, 1.15, 0.35) * wave * uPulse.w;
      }
    } else if (uMatType == 2) {
      // Liquid Immersion Cooling Pool (Water Caustics + Ripple Normal + Low Roughness)
      vec2 wp = vWorldPos.xz;
      float waveH = sin(wp.x * 4.5 + uTime * 2.2) * cos(wp.y * 4.5 - uTime * 1.8) * 0.5 +
                    (noise2(wp * 3.0 + uTime * 0.6) - 0.5) * 0.6;
      micro = waveH * 0.45;
      float caus = caustics(wp, uTime);
      albedo = mix(vec3(0.02, 0.14, 0.22), vec3(0.08, 0.42, 0.56), caus);
      emissive += vec3(0.10, 0.78, 0.98) * (0.28 + caus * 1.35);
      roughness = 0.06;
      metallic = 0.15;
    } else if (uMatType == 3) {
      // Server Rack chassis with procedural ventilation louvers & animated telemetry LEDs
      float n = noise2(vUV * 24.0);
      float row = fract(vUV.y * 14.0);
      float col = fract(vUV.x * 6.0);
      float ledMask = step(0.18, row) * step(row, 0.45) * step(0.15, col) * step(col, 0.35);
      float id = floor(vUV.y * 14.0) * 7.0 + floor(vUV.x * 6.0);
      float blink = step(0.42, fract(sin(id * 91.7 + floor(uTime * 3.0) * 1.7) * 43758.5));
      float isAmber = step(0.75, hash21(vec2(id, 3.1)));
      vec3 ledCol = mix(vec3(0.12, 0.92, 1.0), vec3(1.0, 0.68, 0.15), isAmber);
      emissive += ledCol * ledMask * (0.35 + blink * 1.55);
      roughness = clamp(roughness + (n - 0.5) * 0.18, 0.15, 0.85);
      micro = (row < 0.12 ? -0.5 : 0.0) + (n - 0.5) * 0.18;
    } else if (uMatType == 4) {
      // Plasma / AI Singularity Core (animated FBM subsurface energy)
      float p = fbm(vUV * 6.0 + vec2(uTime * 0.5, -uTime * 0.35));
      emissive *= (0.75 + p * 0.95);
      micro = (p - 0.5) * 0.4;
    } else {
      // Standard brushed industrial metal / composite
      float n = noise2(vUV * vec2(32.0, 8.0));
      albedo *= mix(0.92, 1.08, n);
      roughness = clamp(roughness + (n - 0.5) * 0.16, 0.1, 0.95);
      micro = (n - 0.5) * 0.22;
    }

    // Apply procedural bump perturbation via screen-space derivatives (02. Normal Mapping)
    if (uQuality > 0.5 && abs(micro) > 0.001) {
      vec3 dPdx = dFdx(vWorldPos);
      vec3 dPdy = dFdy(vWorldPos);
      float dHdx = dFdx(micro);
      float dHdy = dFdy(micro);
      vec3 surfGrad = cross(dPdy, N) * dHdx + cross(N, dPdx) * dHdy;
      float det = dot(dPdx, cross(dPdy, N));
      if (abs(det) > 1e-6) {
        N = normalize(N - surfGrad * (0.28 / max(abs(det), 0.05)));
      }
    }

    /* 04. Ambient Occlusion & Contact Shadows */
    float ao = 1.0;
    if (uMatType == 1) {
      // Soft contact shadows under every active 3D machine pedestal
      for (int i = 0; i < 10; i++) {
        float rad = uPads[i].w;
        if (rad > 0.01) {
          float d = length(vWorldPos.xz - uPads[i].xz);
          float occ = smoothstep(rad * 0.55, rad * 1.65, d);
          ao *= mix(0.32, 1.0, occ);
        }
      }
    } else {
      // Crevice & ground-proximity AO on 3D structures
      ao = mix(0.52, 1.0, clamp(vWorldPos.y * 0.75 + 0.35, 0.0, 1.0));
      ao *= mix(0.75, 1.0, clamp(N.y * 0.5 + 0.5, 0.0, 1.0));
    }

    /* Direct PBR Lighting (Cook-Torrance GGX) */
    vec3 F0 = mix(vec3(0.04), albedo, metallic);
    vec3 H = normalize(V + L);
    float NdotL = max(dot(N, L), 0.0);
    float NdotV = max(dot(N, V), 0.001);
    float NdotH = max(dot(N, H), 0.0);
    float HdotV = max(dot(H, V), 0.0);

    float D = D_GGX(NdotH, roughness);
    float G = G_Schlick(NdotV, roughness) * G_Schlick(max(NdotL, 0.001), roughness);
    vec3 F = F_Schlick(HdotV, F0);
    vec3 spec = (D * G * F) / max(4.0 * NdotV * max(NdotL, 0.001), 0.001);
    vec3 kD = (1.0 - F) * (1.0 - metallic);

    float shadow = calcShadow(vLightPos, N, L);
    vec3 direct = (kD * albedo / PI + spec) * uLightColor * NdotL * shadow;

    /* Central Core Point Light (casts dynamic cyan-amber energy across surrounding machines) */
    vec3 corePos = vec3(0.0, 1.7, 0.0);
    vec3 toCore = corePos - vWorldPos;
    float coreDist = length(toCore);
    vec3 Lc = toCore / max(coreDist, 0.001);
    float atten = 1.0 / (1.0 + 0.085 * coreDist * coreDist);
    float NdotLc = max(dot(N, Lc), 0.0);
    vec3 coreCol = vec3(0.28, 0.88, 1.0) * 2.1;
    direct += (kD * albedo / PI + F0 * 0.45) * coreCol * NdotLc * atten;

    /* 06. Subsurface Scattering (SSS) */
    vec3 sssCol = vec3(0.0);
    if (uSSS > 0.01) {
      float wrap = clamp((dot(N, L) + 0.55) / 1.55, 0.0, 1.0);
      float back = pow(clamp(dot(V, -L + N * 0.45), 0.0, 1.0), 3.0);
      float coreBack = pow(clamp(dot(V, -Lc + N * 0.35), 0.0, 1.0), 2.5) * atten;
      sssCol = albedo * (wrap * 0.45 + back * 1.15 + coreBack * 1.4) * uSSS;
    }

    /* HDRI Image-Based Lighting (Diffuse + Specular) */
    vec3 R = reflect(-V, N);
    vec3 envDiff = sampleHDRI(N, 0.92);
    vec3 envSpec = sampleHDRI(R, roughness);
    vec3 F_ibl = F_Schlick(NdotV, F0);
    vec3 ambient = ((1.0 - F_ibl) * (1.0 - metallic) * albedo * envDiff * 0.62 + envSpec * F_ibl * (1.0 - roughness * 0.68)) * ao;

    /* 07. Planar Reflection on Floor & Coolant Pool (High quality) */
    if ((uMatType == 1 || uMatType == 2) && uUsePlanarRefl > 0.5 && uMirror < 0.5) {
      vec2 screenUV = gl_FragCoord.xy / max(uViewport, vec2(1.0));
      screenUV.y = 1.0 - screenUV.y;
      vec2 jitter = (uMatType == 2) ? vec2(micro * 0.015, micro * 0.012) : vec2(0.0);
      vec3 refl = texture(uReflMap, clamp(screenUV + jitter, 0.002, 0.998)).rgb;
      float reflStrength = (uMatType == 2) ? 0.62 : (0.34 * (1.0 - roughness));
      float fres = mix(0.25, 1.0, pow(1.0 - NdotV, 3.0));
      ambient = mix(ambient, refl * 1.15, clamp(reflStrength * fres * ao, 0.0, 0.72));
    }

    /* 09. Fresnel Rim Light */
    float fresnelRim = pow(clamp(1.0 - NdotV, 0.0, 1.0), 3.6);
    vec3 rimTint = (uMatType == 4) ? vec3(1.0, 0.78, 0.35) : vec3(0.26, 0.78, 1.0);
    vec3 rim = rimTint * fresnelRim * (uMatType == 1 ? 0.12 : 0.42) * ao;

    vec3 color = direct + ambient + sssCol + rim + emissive;

    /* 10. Volumetric Height & Distance Fog */
    float camDist = length(uCamPos - vWorldPos);
    float fogFactor = 1.0 - exp(-pow(camDist * 0.036, 1.65));
    float heightFog = exp(-max(vWorldPos.y, 0.0) * 0.32) * 0.25;
    float fog = clamp(fogFactor + heightFog * fogFactor, 0.0, 0.94);
    vec3 fogColor = vec3(0.032, 0.052, 0.085);
    // Warm scatter around central core in fog
    float coreGlowFog = exp(-length(vWorldPos.xz) * 0.14) * 0.18;
    fogColor += vec3(0.06, 0.18, 0.26) * coreGlowFog;
    color = mix(color, fogColor, fog);

    fragColor = vec4(color, 1.0);
  }`;

  /* Volumetric Light Shaft & Particle Additive Shader */
  const VOL_VS = `#version 300 es
  precision highp float;
  layout(location = 0) in vec3 aPos;
  layout(location = 1) in vec3 aNormal;
  layout(location = 2) in vec2 aUV;
  uniform mat4 uVP;
  uniform mat4 uModel;
  out vec2 vUV;
  out vec3 vWorldPos;
  out vec3 vNormal;
  void main() {
    vec4 wp = uModel * vec4(aPos, 1.0);
    vWorldPos = wp.xyz;
    vNormal = normalize(mat3(uModel) * aNormal);
    vUV = aUV;
    gl_Position = uVP * wp;
  }`;

  const VOL_FS = `#version 300 es
  precision highp float;
  in vec2 vUV;
  in vec3 vWorldPos;
  in vec3 vNormal;
  uniform vec3 uCamPos;
  uniform vec3 uColor;
  uniform float uIntensity;
  uniform float uTime;
  out vec4 fragColor;
  void main() {
    vec3 V = normalize(uCamPos - vWorldPos);
    float edgeFade = pow(abs(dot(normalize(vNormal), V)), 1.6);
    float vertFade = smoothstep(0.0, 0.25, vUV.y) * (1.0 - smoothstep(0.55, 1.0, vUV.y));
    float shimmer = 0.85 + 0.15 * sin(vUV.x * 18.84 + uTime * 1.4);
    float a = edgeFade * vertFade * shimmer * uIntensity;
    fragColor = vec4(uColor * a, a);
  }`;

  /* Floating 3D Dust Motes / Data Sparks */
  const PARTICLE_VS = `#version 300 es
  precision highp float;
  layout(location = 0) in vec4 aSeed; // xyz = base pos, w = phase
  uniform mat4 uVP;
  uniform float uTime;
  uniform float uScale;
  out float vAlpha;
  out float vHue;
  void main() {
    vec3 p = aSeed.xyz;
    float t = uTime * 0.42 + aSeed.w * 6.2831;
    p.y = mod(p.y + uTime * 0.35 + aSeed.w * 5.0, 6.2) + 0.25;
    p.x += sin(t) * 0.35;
    p.z += cos(t * 0.85) * 0.35;
    vec4 clip = uVP * vec4(p, 1.0);
    gl_Position = clip;
    gl_PointSize = clamp((22.0 * uScale) / max(clip.w, 1.0), 1.5, 6.5);
    vAlpha = smoothstep(0.25, 1.2, p.y) * (1.0 - smoothstep(4.6, 6.45, p.y)) * 0.72;
    vHue = fract(aSeed.w * 3.7);
  }`;

  const PARTICLE_FS = `#version 300 es
  precision highp float;
  in float vAlpha;
  in float vHue;
  out vec4 fragColor;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    if (d > 1.0) discard;
    float soft = pow(1.0 - d, 2.2);
    vec3 col = mix(vec3(0.25, 0.9, 1.0), vec3(1.0, 0.76, 0.3), step(0.65, vHue));
    fragColor = vec4(col * soft * 1.4, soft * vAlpha);
  }`;

  /* Fullscreen Post-Processing Shaders (Bloom Bright-Pass, Gaussian Blur, ACES Filmic Composite) */
  const QUAD_VS = `#version 300 es
  precision highp float;
  out vec2 vUV;
  void main() {
    vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
    vUV = p;
    gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
  }`;

  const BRIGHT_FS = `#version 300 es
  precision highp float;
  in vec2 vUV;
  uniform sampler2D uTex;
  out vec4 fragColor;
  void main() {
    vec3 c = texture(uTex, vUV).rgb;
    float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
    float knee = smoothstep(0.65, 1.25, luma);
    fragColor = vec4(c * knee, 1.0);
  }`;

  const BLUR_FS = `#version 300 es
  precision highp float;
  in vec2 vUV;
  uniform sampler2D uTex;
  uniform vec2 uDir;
  out vec4 fragColor;
  void main() {
    vec2 texel = uDir / vec2(textureSize(uTex, 0));
    vec3 sum = texture(uTex, vUV).rgb * 0.227027;
    sum += texture(uTex, vUV + texel * 1.3846).rgb * 0.316216;
    sum += texture(uTex, vUV - texel * 1.3846).rgb * 0.316216;
    sum += texture(uTex, vUV + texel * 3.2307).rgb * 0.070270;
    sum += texture(uTex, vUV - texel * 3.2307).rgb * 0.070270;
    fragColor = vec4(sum, 1.0);
  }`;

  /* 12. ACES Filmic Tone Mapping + Bloom Composite + Vignette */
  const POST_FS = `#version 300 es
  precision highp float;
  in vec2 vUV;
  uniform sampler2D uScene;
  uniform sampler2D uBloom;
  uniform float uBloomStrength;
  uniform float uExposure;
  out vec4 fragColor;

  vec3 acesFilmic(vec3 x) {
    const float a = 2.51;
    const float b = 0.03;
    const float c = 2.43;
    const float d = 0.59;
    const float e = 0.14;
    return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
  }

  void main() {
    vec3 hdr = texture(uScene, vUV).rgb;
    if (uBloomStrength > 0.001) {
      hdr += texture(uBloom, vUV).rgb * uBloomStrength;
    }
    hdr *= uExposure;
    vec3 mapped = acesFilmic(hdr);
    // Subtle cinematic vignette
    vec2 d = vUV - 0.5;
    float vig = 1.0 - dot(d, d) * 0.42;
    mapped *= clamp(vig, 0.72, 1.0);
    // Gamma encode
    mapped = pow(max(mapped, 0.0), vec3(1.0 / 2.2));
    fragColor = vec4(mapped, 1.0);
  }`;

  /* ==================== Engine3D Class ==================== */
  class Engine3D {
    constructor(canvas) {
      this.canvas = canvas;
      this.gl = null;
      this.ready = false;
      this.quality = "high"; // "low" | "medium" | "high"
      this.fps = 60;
      this._fpsFrames = 0;
      this._fpsAccum = 0;
      this._lastTs = 0;
      this.time = 0;

      // Camera spherical orbit (clean isometric diorama map framing)
      this.yaw = 0.14;
      this.targetYaw = 0.14;
      this.pitch = 0.56;
      this.dist = 14.6;
      this.targetDist = 14.6;
      this.autoOrbit = false;
      this.camTarget = [0, 0.55, 0.45];
      this.shake = 0;

      // Game visual state (10 tiers)
      this.tierLevels = [1, 0, 0, 0, 0, 0, 0, 0, 0, 0];
      this.tierManagers = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
      this.overclock = false;
      this.prestigeTier = 0;
      this.droneActive = false;
      this.dronePos = [0, 3.2, 0];
      this.droneScreen = { x: -100, y: -100, visible: false };
      this.playerWorkTimer = 0;
      this.sacrificeBeamTimer = 0;
      this.heatLevel = 0.15;
      this.prLevel = 0.85;
      this.playerHeadPos = [0, 1.65, 4.75];
      this.playerScreen = { x: -100, y: -100, visible: false };
      this.workerHeadPos = new Array(10).fill(null);
      this.workerScreens = Array.from({ length: 10 }, () => ({ x: -100, y: -100, visible: false }));
      this.padScreens = Array.from({ length: 9 }, () => ({ x: -100, y: -100, visible: false }));
      this.coreScreen = { x: -100, y: -100, visible: false };
      this.coolingPos = [4.65, 0, 3.35];
      this.coolingScreen = { x: -100, y: -100, visible: false };

      // Shockwave pulses
      this.vfxRings = [];
      this.floorPulse = [0, 0, 0, 0]; // x, radius, z, strength

      // Pad 0 = Foreground Garage Laptop; Pads 1..8 = Horseshoe Data Center around Central Core
      this.padPositions = [
        [0, 0, 4.35, Math.PI * 0.5]
      ];
      for (let i = 1; i < 9; i++) {
        const frac = (i - 1) / 7;
        const a = Math.PI * 0.90 + frac * Math.PI * 1.20;
        const r = 5.05;
        this.padPositions.push([Math.cos(a) * r, 0, Math.sin(a) * r, a]);
      }

      this.initGL();
    }

    initGL() {
      const gl = this.canvas.getContext("webgl2", {
        antialias: true,
        alpha: false,
        depth: true,
        powerPreference: "high-performance"
      });
      if (!gl) {
        console.warn("WebGL2 unavailable");
        return;
      }
      this.gl = gl;
      this.hasFloatFBO = !!gl.getExtension("EXT_color_buffer_float");

      this.progShadow = this.compileProgram(SHADOW_VS, SHADOW_FS);
      this.progPBR = this.compileProgram(PBR_VS, PBR_FS);
      this.progVol = this.compileProgram(VOL_VS, VOL_FS);
      this.progPart = this.compileProgram(PARTICLE_VS, PARTICLE_FS);
      this.progBright = this.compileProgram(QUAD_VS, BRIGHT_FS);
      this.progBlur = this.compileProgram(QUAD_VS, BLUR_FS);
      this.progPost = this.compileProgram(QUAD_VS, POST_FS);

      if (!this.progPBR || !this.progPost) return;

      this.uPBR = this.getUniforms(this.progPBR, [
        "uVP", "uModel", "uLightVP", "uMirror", "uCamPos", "uLightDir", "uLightColor",
        "uAlbedo", "uEmissive", "uMetallic", "uRoughness", "uSSS", "uMatType", "uTime",
        "uUseShadows", "uUsePlanarRefl", "uQuality", "uViewport", "uShadowMap", "uReflMap",
        "uPads[0]", "uPulse"
      ]);
      this.uShadow = this.getUniforms(this.progShadow, ["uLightVP", "uModel"]);
      this.uVol = this.getUniforms(this.progVol, ["uVP", "uModel", "uCamPos", "uColor", "uIntensity", "uTime"]);
      this.uPart = this.getUniforms(this.progPart, ["uVP", "uTime", "uScale"]);
      this.uBright = this.getUniforms(this.progBright, ["uTex"]);
      this.uBlur = this.getUniforms(this.progBlur, ["uTex", "uDir"]);
      this.uPost = this.getUniforms(this.progPost, ["uScene", "uBloom", "uBloomStrength", "uExposure"]);

      // Build reusable GPU meshes
      this.meshes = {
        box: this.uploadMesh(buildBox(1, 1, 1)),
        cyl: this.uploadMesh(buildCylinder(0.5, 0.5, 1, 20)),
        hex: this.uploadMesh(buildCylinder(0.5, 0.56, 1, 8)),
        cone: this.uploadMesh(buildCylinder(0.08, 0.5, 1, 16)),
        sphere: this.uploadMesh(buildSphere(0.5, 14, 20)),
        torus: this.uploadMesh(buildTorus(0.5, 0.12, 26, 12)),
        thinRing: this.uploadMesh(buildTorus(0.5, 0.028, 36, 10)),
        disc: this.uploadMesh(buildDisc(1, 32)),
        volCone: this.uploadMesh(buildOpenCone(0.45, 2.35, 7.5, 24))
      };

      // Floating 3D dust / data particles VAO
      const count = 140;
      const seeds = new Float32Array(count * 4);
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const r = 0.8 + Math.random() * 6.2;
        seeds[i * 4] = Math.cos(a) * r;
        seeds[i * 4 + 1] = Math.random() * 5.8;
        seeds[i * 4 + 2] = Math.sin(a) * r;
        seeds[i * 4 + 3] = Math.random();
      }
      this.particleCount = count;
      this.partVAO = gl.createVertexArray();
      gl.bindVertexArray(this.partVAO);
      const pb = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, pb);
      gl.bufferData(gl.ARRAY_BUFFER, seeds, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
      gl.bindVertexArray(null);

      // Empty VAO for fullscreen post-processing triangles
      this.emptyVAO = gl.createVertexArray();

      this.setupShadowFBO(1024);
      this.resize(true);
      this.ready = true;
    }

    compileProgram(vsSrc, fsSrc) {
      const gl = this.gl;
      const vs = gl.createShader(gl.VERTEX_SHADER);
      gl.shaderSource(vs, vsSrc);
      gl.compileShader(vs);
      if (!gl.getShaderParameter(vs, gl.COMPILE_STATUS)) {
        console.error("VS error:", gl.getShaderInfoLog(vs));
        return null;
      }
      const fs = gl.createShader(gl.FRAGMENT_SHADER);
      gl.shaderSource(fs, fsSrc);
      gl.compileShader(fs);
      if (!gl.getShaderParameter(fs, gl.COMPILE_STATUS)) {
        console.error("FS error:", gl.getShaderInfoLog(fs));
        return null;
      }
      const prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        console.error("Link error:", gl.getProgramInfoLog(prog));
        return null;
      }
      return prog;
    }

    getUniforms(prog, names) {
      const out = {};
      names.forEach((n) => { out[n] = this.gl.getUniformLocation(prog, n); });
      return out;
    }

    uploadMesh(geo) {
      const gl = this.gl;
      const vao = gl.createVertexArray();
      gl.bindVertexArray(vao);

      const bPos = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, bPos);
      gl.bufferData(gl.ARRAY_BUFFER, geo.pos, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);

      const bNor = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, bNor);
      gl.bufferData(gl.ARRAY_BUFFER, geo.nor, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0);

      const bUV = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, bUV);
      gl.bufferData(gl.ARRAY_BUFFER, geo.uv, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(2);
      gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 0, 0);

      const bIdx = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bIdx);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, geo.idx, gl.STATIC_DRAW);

      gl.bindVertexArray(null);
      return { vao, count: geo.idx.length };
    }

    createColorFBO(w, h, withDepth, tryHDR) {
      const gl = this.gl;
      const fbo = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);

      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      const useHDR = tryHDR && this.hasFloatFBO;
      const internal = useHDR ? gl.RGBA16F : gl.RGBA8;
      const type = useHDR ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE;
      gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, gl.RGBA, type, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);

      let depthRB = null;
      if (withDepth) {
        depthRB = gl.createRenderbuffer();
        gl.bindRenderbuffer(gl.RENDERBUFFER, depthRB);
        gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depthRB);
      }

      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE && useHDR) {
        // Fallback to RGBA8 if RGBA16F not renderable
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return { fbo, tex, depthRB, w, h };
    }

    setupShadowFBO(size) {
      const gl = this.gl;
      if (this.shadowFBO) {
        gl.deleteFramebuffer(this.shadowFBO.fbo);
        gl.deleteTexture(this.shadowFBO.tex);
      }
      const fbo = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, size, size, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tex, 0);
      gl.drawBuffers([gl.NONE]);
      gl.readBuffer(gl.NONE);
      const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      this.shadowFBO = ok ? { fbo, tex, size } : null;
    }

    destroyFBO(obj) {
      if (!obj || !this.gl) return;
      this.gl.deleteFramebuffer(obj.fbo);
      this.gl.deleteTexture(obj.tex);
      if (obj.depthRB) this.gl.deleteRenderbuffer(obj.depthRB);
    }

    setQuality(preset) {
      if (preset !== "low" && preset !== "medium" && preset !== "high") return;
      this.quality = preset;
      if (!this.gl) return;
      this.setupShadowFBO(preset === "high" ? 1024 : 512);
      this.resize(true);
    }

    getEffectReport() {
      const q = this.quality;
      return [
        { name: "HDRI Image-Based Lighting", status: "Active", detail: "Procedural studio softbox + skylight dome" },
        { name: "PBR Cook-Torrance GGX", status: "Active", detail: "Metallic/roughness workflow on all meshes" },
        { name: "Procedural Noise & Roughness", status: "Active", detail: "FBM micro-wear & brushed metal maps" },
        { name: "Normal Mapping (Screen-space)", status: q === "low" ? "Light" : "Active", detail: q === "low" ? "Vertex normals (Low perf)" : "dFdx/dFdy procedural bump perturbation" },
        { name: "Ambient Occlusion & Contact", status: "Active", detail: "Dynamic machine footprint + cavity AO" },
        { name: "Soft Directional Shadows", status: q === "low" ? "Fallback" : (q === "medium" ? "Active (512)" : "Active (1024 PCF)"), detail: q === "low" ? "Analytical contact shadow" : "Shadow Map FBO + PCF" },
        { name: "Subsurface Scattering (SSS)", status: "Active", detail: "Wrap + backlit glow on coolant & fusion core" },
        { name: "Planar Floor Reflection", status: q === "high" ? "Active (FBO)" : "HDRI Fallback", detail: q === "high" ? "Mirrored FBO Fresnel reflection" : "Analytical HDRI reflection" },
        { name: "Water / Coolant Caustics", status: "Active", detail: "Animated dual-layer immersion pool caustics" },
        { name: "Fresnel Rim Light", status: "Active", detail: "View-angle silhouette rim lighting" },
        { name: "Volumetric Fog & Light Shafts", status: q === "low" ? "Fog Only" : "Active", detail: q === "low" ? "Exponential height fog" : "Height fog + additive god-rays + dust motes" },
        { name: "HDR Emissive Bloom", status: q === "low" ? "Off (Fast)" : (q === "medium" ? "1-Pass" : "2-Pass"), detail: q === "low" ? "Disabled for max FPS" : "Threshold + separable Gaussian blur" },
        { name: "ACES Filmic Tone Mapping", status: "Active", detail: "Narkowicz ACES curve + gamma" }
      ];
    }

    resize(force) {
      if (!this.gl) return;
      const rect = this.canvas.getBoundingClientRect();
      const rawDPR = global.devicePixelRatio || 1;
      const dpr = this.quality === "low" ? Math.min(rawDPR, 0.85) :
                  this.quality === "medium" ? Math.min(rawDPR, 1.15) :
                  Math.min(rawDPR, 1.75);
      const w = Math.max(2, Math.floor(rect.width * dpr));
      const h = Math.max(2, Math.floor(rect.height * dpr));
      if (!force && this.canvas.width === w && this.canvas.height === h) return;

      this.canvas.width = w;
      this.canvas.height = h;

      this.destroyFBO(this.sceneFBO);
      this.destroyFBO(this.reflFBO);
      this.destroyFBO(this.bloomA);
      this.destroyFBO(this.bloomB);

      this.sceneFBO = this.createColorFBO(w, h, true, true);
      const rw = Math.max(2, Math.floor(w * 0.5));
      const rh = Math.max(2, Math.floor(h * 0.5));
      this.reflFBO = this.createColorFBO(rw, rh, true, false);
      const bw = Math.max(2, Math.floor(w * 0.35));
      const bh = Math.max(2, Math.floor(h * 0.35));
      this.bloomA = this.createColorFBO(bw, bh, false, true);
      this.bloomB = this.createColorFBO(bw, bh, false, true);
    }

    triggerVFX(tierIndex, major) {
      let x = 0, z = 0;
      if (tierIndex >= 0 && tierIndex < 9) {
        x = this.padPositions[tierIndex][0];
        z = this.padPositions[tierIndex][2];
      }
      if (this.vfxRings.length > 5) this.vfxRings.shift();
      this.vfxRings.push({
        x, z,
        age: 0,
        dur: major ? 0.72 : 0.42,
        maxR: major ? 3.8 : 1.75,
        color: major ? [1.2, 0.85, 0.22] : [0.22, 0.92, 1.05]
      });
      this.floorPulse = [x, 0.2, z, major ? 1.0 : 0.5];
      if (major) {
        this.shake = Math.min(0.22, this.shake + 0.14);
      }
    }

    triggerPlayerWork() {
      this.playerWorkTimer = 0.6;
      this.triggerVFX(0, false);
    }

    triggerSacrifice() {
      this.sacrificeBeamTimer = 1.65;
      this.shake = Math.min(0.28, this.shake + 0.2);
      this.triggerVFX(-1, true);
    }

    updateState(state) {
      this.tierLevels = state.levels;
      this.tierManagers = state.managers || this.tierManagers;
      this.overclock = state.overclock;
      this.prestigeTier = state.prestigeTier;
      this.droneActive = state.droneActive;
      if (typeof state.heatLevel === "number") this.heatLevel = state.heatLevel;
      if (typeof state.prLevel === "number") this.prLevel = state.prLevel;
    }

    drawCharacter(push, x, y, z, rotY, t, working, isPlayer, phase) {
      const p = phase || 0;
      const bounce = working ? Math.abs(Math.sin(t * 16 + p)) * 0.08 : Math.sin(t * 2.2 + p) * 0.025;
      const typeL = working ? Math.sin(t * 28 + p) * 0.45 : Math.sin(t * 2.2 + p) * 0.06;
      const typeR = working ? Math.cos(t * 28 + p) * 0.45 : -Math.sin(t * 2.2 + p) * 0.06;

      // Sleek tech hoodie / engineer jacket
      const bodyCol = isPlayer ? [0.14, 0.36, 0.58] : [0.16, 0.38, 0.36];
      const trimEmissive = isPlayer
        ? (working ? [0.18, 0.78, 1.0] : [0.04, 0.24, 0.34])
        : (working ? [0.18, 0.92, 0.68] : [0.06, 0.28, 0.22]);
      push(this.meshes.cyl, [x, y + 0.38 + bounce, z], [0, rotY, 0], [0.42, 0.56, 0.36],
        bodyCol, [0, 0, 0], 0.22, 0.58, 0, 0);

      // Head
      const hy = y + 0.84 + bounce;
      push(this.meshes.sphere, [x, hy, z], [working ? Math.sin(t * 14 + p) * 0.1 : 0, rotY, 0], [0.34, 0.34, 0.34],
        [0.86, 0.72, 0.6], [0, 0, 0], 0.05, 0.55, 0, 0);

      // Glowing AR / Dev Visor facing forward (+Z in local rotY)
      const vx = x + Math.sin(rotY) * 0.14;
      const vz = z + Math.cos(rotY) * 0.14;
      push(this.meshes.box, [vx, hy + 0.02, vz], [0, rotY, 0], [0.28, 0.1, 0.12],
        [0.08, 0.1, 0.14], trimEmissive, 0.88, 0.14, 0, 0);

      // Noise-cancelling headphones for engineers (instead of cult hoods)
      if (!isPlayer) {
        push(this.meshes.torus, [x, hy + 0.1, z], [Math.PI * 0.5, rotY, 0], [0.22, 0.22, 0.18],
          [0.18, 0.22, 0.28], [0.08, 0.45, 0.42], 0.8, 0.25, 0, 0);
      }

      // Left & Right typing arms
      for (let s = -1; s <= 1; s += 2) {
        const armAngle = s < 0 ? typeL : typeR;
        const ax = x + Math.cos(rotY) * s * 0.25 + Math.sin(rotY) * 0.14;
        const az = z - Math.sin(rotY) * s * 0.25 + Math.cos(rotY) * 0.14;
        push(this.meshes.box, [ax, y + 0.46 + bounce + armAngle * 0.1, az], [0.65 + armAngle, rotY, 0], [0.11, 0.34, 0.11],
          bodyCol, [0, 0, 0], 0.15, 0.65, 0, 0);
      }
      return [x, hy + 0.45, z];
    }

    /* Assemble all 3D draw items for current frame */
    buildDrawList() {
      const items = [];
      const t = this.time;
      const oc = this.overclock ? 1.65 : 1.0;

      const push = (mesh, pos, rot, scale, albedo, emissive, metal, rough, matType, sss) => {
        items.push({
          mesh,
          model: mat4TRS(pos, rot, scale),
          albedo,
          emissive: emissive || [0, 0, 0],
          metal: metal ?? 0.5,
          rough: rough ?? 0.4,
          matType: matType || 0,
          sss: sss || 0
        });
      };

      // 1. Main Facility Floor
      push(this.meshes.disc, [0, 0, 0], [0, 0, 0], [26, 1, 26], [0.11, 0.14, 0.19], [0, 0, 0], 0.28, 0.42, 1, 0);

      // 2. Central Immersion Cooling Pool & Sacrifice Altar
      push(this.meshes.disc, [0, 0.025, 0], [0, 0, 0], [2.25, 1, 2.25], [0.06, 0.18, 0.28], [0, 0, 0], 0.15, 0.06, 2, 0);
      push(this.meshes.torus, [0, 0.06, 0], [0, 0, 0], [4.55, 0.9, 4.55], [0.28, 0.33, 0.4], [0, 0, 0], 0.85, 0.26, 0, 0);

      // 3. Central AI Singularity Pedestal & Levitating Core
      push(this.meshes.hex, [0, 0.45, 0], [0, t * 0.12, 0], [1.9, 0.9, 1.9], [0.2, 0.24, 0.3], [0, 0, 0], 0.78, 0.32, 0, 0);
      const activeCount = this.tierLevels.reduce((acc, lv) => acc + (lv > 0 ? 1 : 0), 0);
      const coreScale = 0.68 + activeCount * 0.055 + Math.min(this.prestigeTier, 5) * 0.04;
      const coreY = 1.75 + Math.sin(t * 2.1) * 0.14;
      const sacrificing = this.sacrificeBeamTimer > 0;
      const hl = Math.max(0, Math.min(1, this.heatLevel || 0));
      const thermalCol = hl < 0.5
        ? [0.22 + hl * 1.9, 1.05 - hl * 0.2, 1.35 - hl * 1.7]
        : [1.17 + (hl - 0.5) * 1.4, 0.95 - (hl - 0.5) * 1.4, 0.5 - (hl - 0.5) * 0.6];
      const coreCol = sacrificing ? [0.35, 1.85, 1.45] : (this.overclock ? [1.65, 1.05, 0.25] : thermalCol);
      push(this.meshes.sphere, [0, coreY, 0], [t * 0.4, t * 0.7, 0], [coreScale, coreScale, coreScale],
        [0.12, 0.55, 0.72], coreCol, 0.2, 0.15, 4, 0.85);
      push(this.meshes.thinRing, [0, coreY, 0], [0.6 + t * 0.8 * oc, t * 0.6 * oc, 0.3], [coreScale * 2.15, coreScale * 2.15, coreScale * 2.15],
        [0.85, 0.68, 0.32], sacrificing ? [0.35, 1.75, 1.35] : (hl > 0.7 ? [1.85, 0.42, 0.22] : [0.95, 0.65, 0.16]), 0.9, 0.2, 0, 0);
      if (sacrificing) {
        const beamH = 7.5;
        const beamR = 0.34 + Math.sin(t * 24) * 0.08;
        push(this.meshes.cyl, [0, beamH * 0.5, 0], [0, t * 4, 0], [beamR, beamH, beamR],
          [0.25, 0.95, 0.85], [0.35, 2.0, 1.65], 0.1, 0.1, 4, 1.2);
      }
      if (activeCount >= 3) {
        push(this.meshes.thinRing, [0, coreY, 0], [-0.5 - t * 0.65 * oc, -t * 0.9 * oc, 0.9], [coreScale * 2.65, coreScale * 2.65, coreScale * 2.65],
          [0.35, 0.85, 0.98], [0.16, 0.75, 0.95], 0.88, 0.22, 0, 0);
      }

      // 4. Machine Pads (Pad 0 = Foreground Garage, Pads 1..8 = Data Center Horseshoe)
      for (let i = 0; i < 9; i++) {
        const lv = this.tierLevels[i] || 0;
        const mgr = this.tierManagers[i] || 0;
        const [px, , pz, ang] = this.padPositions[i];
        const rotY = i === 0 ? Math.PI : (-ang + Math.PI * 0.5);
        push(this.meshes.hex, [px, 0.08, pz], [0, rotY, 0], [i === 0 ? 2.45 : 2.05, 0.16, i === 0 ? 2.45 : 2.05],
          lv > 0 ? [0.22, 0.26, 0.33] : [0.13, 0.15, 0.19],
          lv > 0 ? [0.04, 0.14, 0.2] : [0, 0, 0], 0.72, 0.36, 0, 0);

        if (lv <= 0) {
          this.workerHeadPos[i] = null;
          continue;
        }
        const growth = 1.0 + Math.min(Math.log10(lv + 1) * 0.13, 0.34);

        if (i === 0) {
          // Tier 0: Cozy Garage Desk, Laptop, Second "Dizi/Netflix" Monitor, Coffee Mug & Player Character!
          const working = this.playerWorkTimer > 0 || mgr > 0;
          // Desk top & legs
          push(this.meshes.box, [px, 0.56, pz - 0.18], [0, 0, 0], [1.75, 0.1, 0.88], [0.38, 0.26, 0.18], [0, 0, 0], 0.12, 0.68, 0, 0);
          push(this.meshes.box, [px - 0.72, 0.28, pz - 0.18], [0, 0, 0], [0.1, 0.5, 0.76], [0.24, 0.27, 0.32], [0, 0, 0], 0.75, 0.35, 0, 0);
          push(this.meshes.box, [px + 0.72, 0.28, pz - 0.18], [0, 0, 0], [0.1, 0.5, 0.76], [0.24, 0.27, 0.32], [0, 0, 0], 0.75, 0.35, 0, 0);
          // Main Laptop (glows bright cyan when typing!)
          const scrGlow = working ? [0.35, 1.35, 1.65] : [0.12, 0.55, 0.75];
          push(this.meshes.box, [px, 0.64, pz - 0.12], [0, 0, 0], [0.76, 0.04, 0.5], [0.18, 0.2, 0.25], [0, 0, 0], 0.8, 0.3, 0, 0);
          push(this.meshes.box, [px, 0.92, pz - 0.36], [-0.18, 0, 0], [0.76 * growth, 0.48 * growth, 0.05], [0.12, 0.16, 0.22], scrGlow, 0.3, 0.18, 0, 0);
          // Side "Dizi / Stream" Monitor (subtle warm pink/red screen)
          push(this.meshes.box, [px + 0.58, 0.9, pz - 0.28], [-0.12, -0.35, 0], [0.46, 0.34, 0.04], [0.15, 0.12, 0.18], [0.95, 0.22, 0.42], 0.3, 0.2, 0, 0);
          // Coffee Mug
          push(this.meshes.cyl, [px - 0.58, 0.68, pz - 0.05], [0, 0, 0], [0.14, 0.16, 0.14], [0.95, 0.85, 0.65], [0, 0, 0], 0.1, 0.3, 0, 0);
          // Chair + Player Character sitting in front of desk facing the laptop (-Z)
          push(this.meshes.box, [px, 0.34, pz + 0.58], [0, 0, 0], [0.5, 0.08, 0.46], [0.18, 0.2, 0.26], [0, 0, 0], 0.4, 0.5, 0, 0);
          this.playerHeadPos = this.drawCharacter(push, px, 0.36, pz + 0.52, Math.PI, t, working, true, 0);
          this.workerHeadPos[0] = this.playerHeadPos;
        } else if (i === 1) {
          // Tier 1: GPU Mining Rig with 3 spinning fans
          push(this.meshes.box, [px, 0.75, pz], [0, rotY, 0], [1.5, 1.12 * growth, 0.66], [0.22, 0.25, 0.3], [0, 0, 0], 0.82, 0.3, 0, 0);
          push(this.meshes.box, [px, 1.36 * growth, pz], [0, rotY, 0], [1.36, 0.1, 0.52], [0.76, 0.44, 0.22], [0.65, 0.32, 0.06], 0.92, 0.22, 0, 0);
          for (let f = -1; f <= 1; f++) {
            const ox = Math.cos(rotY) * f * 0.44;
            const oz = -Math.sin(rotY) * f * 0.44;
            const fx = px + ox + Math.sin(rotY) * 0.35;
            const fz = pz + oz + Math.cos(rotY) * 0.35;
            push(this.meshes.cyl, [fx, 0.76, fz], [Math.PI * 0.5, rotY, t * 7.5 * oc + f], [0.34, 0.08, 0.34],
              [0.32, 0.36, 0.42], [0.15, 0.72, 0.9], 0.85, 0.25, 0, 0);
          }
        } else if (i === 2) {
          // Tier 2: Liquid Immersion Rack (Subsurface Scattering!)
          push(this.meshes.box, [px, 0.28, pz], [0, rotY, 0], [1.4, 0.24, 1.05], [0.25, 0.3, 0.36], [0, 0, 0], 0.85, 0.28, 0, 0);
          for (let c = -1; c <= 1; c += 2) {
            const ox = Math.cos(rotY) * c * 0.36;
            const oz = -Math.sin(rotY) * c * 0.36;
            push(this.meshes.cyl, [px + ox, 1.05 * growth, pz + oz], [0, 0, 0], [0.5, 1.32 * growth, 0.5],
              [0.14, 0.78, 0.92], [0.18, 0.82, 1.05], 0.12, 0.1, 4, 1.1);
            push(this.meshes.cyl, [px + ox, 1.72 * growth, pz + oz], [0, 0, 0], [0.58, 0.14, 0.58],
              [0.32, 0.36, 0.42], [0, 0, 0], 0.9, 0.24, 0, 0);
          }
        } else if (i === 3) {
          // Tier 3: Edge Data Center (Twin Brushed Steel Server Monoliths)
          for (let s = -1; s <= 1; s += 2) {
            const ox = Math.cos(rotY) * s * 0.42;
            const oz = -Math.sin(rotY) * s * 0.42;
            push(this.meshes.box, [px + ox, 1.25 * growth, pz + oz], [0, rotY, 0], [0.64, 2.15 * growth, 0.82],
              [0.16, 0.2, 0.26], [0, 0, 0], 0.84, 0.28, 3, 0);
          }
        } else if (i === 4) {
          // Tier 4: Autonomous Foundry (Articulated Robotic Arm)
          push(this.meshes.cyl, [px, 0.4, pz], [0, 0, 0], [0.92, 0.48, 0.92], [0.28, 0.32, 0.38], [0, 0, 0], 0.82, 0.32, 0, 0);
          const armSwing = Math.sin(t * 1.9 * oc) * 0.55;
          push(this.meshes.box, [px, 1.12, pz], [armSwing * 0.4, rotY + armSwing, 0], [0.24, 1.12, 0.24],
            [0.86, 0.58, 0.16], [0.18, 0.08, 0.0], 0.72, 0.32, 0, 0);
          const tipX = px + Math.sin(rotY + armSwing) * 0.52;
          const tipZ = pz + Math.cos(rotY + armSwing) * 0.52;
          push(this.meshes.sphere, [tipX, 1.64 + Math.cos(t * 3.8 * oc) * 0.12, tipZ], [0, 0, 0], [0.28, 0.28, 0.28],
            [0.95, 0.85, 0.4], [1.6, 1.1, 0.28], 0.2, 0.18, 4, 0.7);
        } else if (i === 5) {
          // Tier 5: Neural Megafactory (Triple Tensor Pillars + Rotating Synapse Crown)
          push(this.meshes.hex, [px, 0.3, pz], [0, 0, 0], [1.55, 0.32, 1.55], [0.22, 0.26, 0.32], [0, 0, 0], 0.85, 0.28, 0, 0);
          for (let p = 0; p < 3; p++) {
            const pa = rotY + (p / 3) * Math.PI * 2;
            const tx = px + Math.cos(pa) * 0.44;
            const tz = pz + Math.sin(pa) * 0.44;
            push(this.meshes.box, [tx, 1.15 * growth, tz], [0, pa, 0], [0.34, 1.7 * growth, 0.34],
              [0.18, 0.22, 0.28], [0, 0, 0], 0.86, 0.24, 3, 0);
          }
          push(this.meshes.thinRing, [px, 1.95 * growth, pz], [0.2, t * 1.8 * oc, 0], [1.45, 1.45, 1.45],
            [0.95, 0.72, 0.25], [1.45, 0.92, 0.2], 0.9, 0.18, 0, 0);
        } else if (i === 6) {
          // Tier 6: Tokamak Fusion Core (Levitating SSS Plasma Torus + Magnetic Coils)
          push(this.meshes.hex, [px, 0.35, pz], [0, 0, 0], [1.3, 0.42, 1.3], [0.24, 0.27, 0.33], [0, 0, 0], 0.88, 0.26, 0, 0);
          const ty = 1.45 + Math.sin(t * 2.5) * 0.1;
          push(this.meshes.torus, [px, ty, pz], [0.35, t * 1.4 * oc, 0.2], [1.3 * growth, 1.3 * growth, 1.3 * growth],
            [1.0, 0.48, 0.12], [1.95, 0.92, 0.22], 0.15, 0.18, 4, 1.2);
          push(this.meshes.thinRing, [px, ty, pz], [Math.PI * 0.5, t * 2.1 * oc, 0], [1.7 * growth, 1.7 * growth, 1.7 * growth],
            [0.62, 0.68, 0.76], [0.2, 0.65, 0.85], 0.92, 0.2, 0, 0);
        } else if (i === 7) {
          // Tier 7: Lunar Orbital Uplink Spire + Rotating Dish
          push(this.meshes.cone, [px, 1.25 * growth, pz], [0, 0, 0], [0.82, 2.25 * growth, 0.82], [0.3, 0.35, 0.42], [0, 0, 0], 0.88, 0.28, 0, 0);
          push(this.meshes.torus, [px, 2.3 * growth, pz], [0.55, t * 1.1 * oc, 0], [1.15, 1.15, 1.15],
            [0.78, 0.84, 0.9], [0.22, 0.86, 1.1], 0.86, 0.2, 0, 0);
          push(this.meshes.sphere, [px, 2.5 * growth, pz], [0, 0, 0], [0.32, 0.32, 0.32],
            [0.4, 0.9, 1.0], [0.45, 1.45, 1.85], 0.2, 0.15, 4, 0.8);
        } else if (i === 8) {
          // Tier 8: Quantum Singularity (Levitating Cryogenic Cube + 4 Pylons)
          const qy = 1.55 + Math.sin(t * 2.8) * 0.18;
          push(this.meshes.box, [px, qy, pz], [t * 0.9 * oc, t * 1.3 * oc, 0.4], [0.76 * growth, 0.76 * growth, 0.76 * growth],
            [0.14, 0.62, 0.85], [0.28, 1.25, 1.75], 0.92, 0.12, 4, 1.0);
          for (let q = 0; q < 4; q++) {
            const qa = rotY + q * Math.PI * 0.5 + Math.PI * 0.25;
            push(this.meshes.cyl, [px + Math.cos(qa) * 0.62, 0.85, pz + Math.sin(qa) * 0.62], [0, 0, 0], [0.16, 1.45, 0.16],
              [0.26, 0.32, 0.4], [0.1, 0.45, 0.65], 0.9, 0.22, 0, 0);
          }
        }

        // Animated 3D Cultist Worker standing in front of automated station (facing machine)
        if (i >= 1 && mgr > 0) {
          const wx = px - Math.sin(rotY) * 1.12;
          const wz = pz - Math.cos(rotY) * 1.12;
          this.workerHeadPos[i] = this.drawCharacter(push, wx, 0.16, wz, rotY, t, true, false, i * 1.37);
        } else if (i >= 1) {
          this.workerHeadPos[i] = null;
        }
      }

      // 4b. Dedicated 3D Cooling Tower & Eco Hub (interactive on map)
      {
        const [cx, , cz] = this.coolingPos;
        const hl = Math.max(0, Math.min(1, this.heatLevel || 0));
        const ringCol = hl > 0.7 ? [1.85, 0.42, 0.25] : [0.18, 1.05, 1.35];
        push(this.meshes.hex, [cx, 0.08, cz], [0, 0, 0], [1.9, 0.16, 1.9], [0.16, 0.22, 0.28], [0.02, 0.12, 0.18], 0.7, 0.35, 0, 0);
        push(this.meshes.cyl, [cx, 0.62, cz], [0, 0, 0], [1.05, 1.05, 1.05], [0.22, 0.32, 0.4], [0, 0, 0], 0.78, 0.28, 0, 0);
        push(this.meshes.cyl, [cx, 1.24, cz], [0, t * (2.5 + hl * 4.5), 0], [0.82, 0.28, 0.82], [0.18, 0.56, 0.68], ringCol, 0.35, 0.2, 4, 0.9);
        push(this.meshes.thinRing, [cx, 1.48 + Math.sin(t * 2.4) * 0.08, cz], [0.2, t * (1.8 + hl * 3), 0], [1.22, 1.22, 1.22], [0.4, 0.85, 0.95], ringCol, 0.85, 0.2, 0, 0);
        // Cooling water pipe to central pool
        const angC = Math.atan2(cx, cz);
        const lenC = Math.hypot(cx, cz) - 2.2;
        push(this.meshes.box, [cx * 0.55, 0.06, cz * 0.55], [0, angC, 0], [0.22, 0.08, lenC], [0.14, 0.26, 0.34], [0.06, 0.45, 0.65], 0.7, 0.3, 0, 0);
      }

      // 4c. Glowing Fiber-Optic Campus Pathways & Walking 3D Engineers / Data Packets
      for (let i = 0; i < 9; i++) {
        if ((this.tierLevels[i] || 0) <= 0) continue;
        const [px, , pz] = this.padPositions[i];
        const ang = Math.atan2(px, pz);
        const dist = Math.hypot(px, pz);
        const segLen = Math.max(0.5, dist - 2.3);
        const active = (this.tierManagers[i] || 0) > 0 || (i === 0 && this.playerWorkTimer > 0);
        // Pathway conduit
        push(this.meshes.box, [px * 0.54, 0.04, pz * 0.54], [0, ang, 0], [0.24, 0.05, segLen],
          [0.14, 0.19, 0.26], active ? [0.08, 0.52, 0.68] : [0.03, 0.14, 0.2], 0.75, 0.32, 0, 0);
        // Glowing data packet zipping from station to Core
        if (active) {
          const frac = ((t * 0.45 + i * 0.29) % 1);
          const u = 0.85 - frac * 0.62;
          push(this.meshes.box, [px * u, 0.16, pz * u], [0, ang + t * 3, 0], [0.2, 0.14, 0.2],
            [0.3, 0.95, 1.0], [0.35, 1.5, 1.8], 0.4, 0.2, 4, 0.8);
        }
        // Walking 3D Courier strolling between Core and station when automated
        if (i >= 1 && (this.tierManagers[i] || 0) > 0 && i <= 5) {
          const wave = Math.sin(t * 0.62 + i * 1.9);
          const u = 0.55 + wave * 0.26;
          const dir = Math.cos(t * 0.62 + i * 1.9) >= 0 ? ang : ang + Math.PI;
          const sideX = Math.cos(ang) * 0.42;
          const sideZ = -Math.sin(ang) * 0.42;
          const cx = px * u + sideX;
          const cz = pz * u + sideZ;
          this.drawCharacter(push, cx, 0.06, cz, dir, t, true, false, i * 2.1);
        }
      }

      // 4d. 3D Eco Protesters with Picket Signs when PR drops below 80%
      if ((this.prLevel || 1) < 0.80) {
        const count = this.prLevel < 0.60 ? 3 : 2;
        for (let p = 0; p < count; p++) {
          const ex = -5.6 + p * 0.85;
          const ez = 3.8 + (p % 2) * 0.55;
          const bob = Math.abs(Math.sin(t * 6.5 + p * 1.4)) * 0.12;
          // Protester body & head
          push(this.meshes.cyl, [ex, 0.36 + bob, ez], [0, 0.5, 0], [0.36, 0.5, 0.32], [0.55, 0.22, 0.14], [0, 0, 0], 0.15, 0.7, 0, 0);
          push(this.meshes.sphere, [ex, 0.76 + bob, ez], [0, 0, 0], [0.3, 0.3, 0.3], [0.85, 0.7, 0.58], [0, 0, 0], 0.05, 0.6, 0, 0);
          // Picket sign pole & glowing orange/red placard
          push(this.meshes.cyl, [ex + 0.22, 0.9 + bob, ez], [0, 0, 0], [0.05, 1.1, 0.05], [0.5, 0.4, 0.3], [0, 0, 0], 0.2, 0.7, 0, 0);
          push(this.meshes.box, [ex + 0.22, 1.45 + bob, ez], [0, 0.4, Math.sin(t * 5 + p) * 0.08], [0.62, 0.38, 0.06],
            [0.95, 0.32, 0.18], [1.4, 0.38, 0.15], 0.2, 0.4, 0, 0);
        }
      }

      // 5. Tier 9: Dyson Matrioshka Crown (Monumental Counter-Rotating Rings above facility)
      if ((this.tierLevels[9] || 0) > 0) {
        const dy = 3.35;
        push(this.meshes.thinRing, [0, dy, 0], [0.35, t * 0.55 * oc, 0.25], [9.2, 9.2, 9.2],
          [0.95, 0.72, 0.28], [1.55, 1.0, 0.24], 0.95, 0.18, 0, 0);
        push(this.meshes.thinRing, [0, dy, 0], [-0.45, -t * 0.72 * oc, 0.6], [7.5, 7.5, 7.5],
          [0.28, 0.85, 0.98], [0.24, 1.15, 1.55], 0.92, 0.18, 0, 0);
        push(this.meshes.thinRing, [0, dy, 0], [0.95, t * 0.9 * oc, -0.35], [5.6, 5.6, 5.6],
          [0.95, 0.76, 0.32], [1.4, 0.95, 0.28], 0.95, 0.16, 0, 0);
      }

      // 6. Prominent Golden Investor Drone (VTOL twin-rotor chassis cruising foreground airspace)
      if (this.droneActive) {
        const dx = Math.sin(t * 0.65) * 4.2;
        const dz = Math.cos(t * 0.65) * 2.8 + 0.6;
        const dy = 2.95 + Math.sin(t * 3.2) * 0.26;
        const heading = Math.atan2(Math.cos(t * 0.65) * 4.2, -Math.sin(t * 0.65) * 2.8);
        this.dronePos = [dx, dy, dz];
        // Main golden VTOL fuselage
        push(this.meshes.hex, [dx, dy, dz], [0.12, heading, Math.sin(t * 2.0) * 0.12], [1.15, 0.38, 1.15],
          [0.98, 0.78, 0.24], [1.85, 1.25, 0.22], 0.94, 0.16, 0, 0);
        // Glowing central VC funding core orb
        push(this.meshes.sphere, [dx, dy - 0.18, dz], [0, 0, 0], [0.46, 0.46, 0.46],
          [1.0, 0.92, 0.55], [2.4, 1.65, 0.35], 0.1, 0.12, 4, 1.0);
        // Twin outboard spinning rotor rings
        for (let side = -1; side <= 1; side += 2) {
          const rx = dx + Math.cos(heading) * side * 0.85;
          const rz = dz - Math.sin(heading) * side * 0.85;
          push(this.meshes.thinRing, [rx, dy + 0.16, rz], [0, t * 8.0 * side, 0], [0.95, 0.95, 0.95],
            [0.35, 0.92, 1.0], [0.35, 1.35, 1.65], 0.9, 0.18, 0, 0);
        }
        // Pulsing outer golden radar halo
        const haloS = 2.05 + Math.sin(t * 5.0) * 0.16;
        push(this.meshes.thinRing, [dx, dy, dz], [0.15, -t * 2.8, 0], [haloS, haloS, haloS],
          [1.0, 0.84, 0.32], [1.9, 1.25, 0.2], 0.92, 0.18, 0, 0);
      }

      return items;
    }

    drawPBRList(items, vp, lightVP, camPos, lightDir, isMirror, vw, vh) {
      const gl = this.gl;
      gl.useProgram(this.progPBR);
      gl.uniformMatrix4fv(this.uPBR.uVP, false, vp);
      gl.uniformMatrix4fv(this.uPBR.uLightVP, false, lightVP);
      gl.uniform1f(this.uPBR.uMirror, isMirror ? 1.0 : 0.0);
      gl.uniform3fv(this.uPBR.uCamPos, camPos);
      gl.uniform3fv(this.uPBR.uLightDir, lightDir);
      gl.uniform3f(this.uPBR.uLightColor, 2.35, 2.15, 1.92);
      gl.uniform1f(this.uPBR.uTime, this.time);
      gl.uniform1f(this.uPBR.uUseShadows, (!isMirror && this.quality !== "low" && this.shadowFBO) ? 1.0 : 0.0);
      gl.uniform1f(this.uPBR.uUsePlanarRefl, (!isMirror && this.quality === "high" && this.reflFBO) ? 1.0 : 0.0);
      gl.uniform1f(this.uPBR.uQuality, this.quality === "high" ? 2.0 : (this.quality === "medium" ? 1.0 : 0.0));
      gl.uniform2f(this.uPBR.uViewport, vw, vh);
      gl.uniform4fv(this.uPBR.uPulse, this.floorPulse);

      // Upload active machine pad positions for dynamic floor contact occlusion (center + 9 pads)
      const pads = new Float32Array(40);
      pads[0] = 0; pads[1] = 0; pads[2] = 0; pads[3] = 2.25;
      for (let i = 0; i < 9; i++) {
        const base = (i + 1) * 4;
        pads[base] = this.padPositions[i][0];
        pads[base + 1] = 0;
        pads[base + 2] = this.padPositions[i][2];
        pads[base + 3] = (this.tierLevels[i] > 0) ? 1.22 : 0.7;
      }
      gl.uniform4fv(this.uPBR["uPads[0]"], pads);

      if (this.shadowFBO) {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, this.shadowFBO.tex);
        gl.uniform1i(this.uPBR.uShadowMap, 0);
      }
      if (this.reflFBO && !isMirror) {
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, this.reflFBO.tex);
        gl.uniform1i(this.uPBR.uReflMap, 1);
      }

      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        if (isMirror && (it.matType === 1 || it.matType === 2)) continue;
        gl.uniformMatrix4fv(this.uPBR.uModel, false, it.model);
        gl.uniform3fv(this.uPBR.uAlbedo, it.albedo);
        gl.uniform3fv(this.uPBR.uEmissive, it.emissive);
        gl.uniform1f(this.uPBR.uMetallic, it.metal);
        gl.uniform1f(this.uPBR.uRoughness, it.rough);
        gl.uniform1f(this.uPBR.uSSS, it.sss);
        gl.uniform1i(this.uPBR.uMatType, it.matType);
        gl.bindVertexArray(it.mesh.vao);
        gl.drawElements(gl.TRIANGLES, it.mesh.count, gl.UNSIGNED_SHORT, 0);
      }
    }

    render(ts) {
      if (!this.ready) return;
      const gl = this.gl;

      if (!this._lastTs) this._lastTs = ts;
      const dt = Math.min(0.05, (ts - this._lastTs) / 1000);
      this._lastTs = ts;
      this.time += dt;

      // Measure real FPS
      this._fpsFrames++;
      this._fpsAccum += dt;
      if (this._fpsAccum >= 0.4) {
        this.fps = Math.round(this._fpsFrames / this._fpsAccum);
        this._fpsFrames = 0;
        this._fpsAccum = 0;
      }

      this.resize(false);

      // Update camera smoothly
      if (this.autoOrbit) this.targetYaw += dt * 0.14;
      this.yaw += (this.targetYaw - this.yaw) * Math.min(1, dt * 6);
      this.dist += (this.targetDist - this.dist) * Math.min(1, dt * 7);
      this.shake = Math.max(0, this.shake - dt * 0.75);
      this.playerWorkTimer = Math.max(0, this.playerWorkTimer - dt);
      this.sacrificeBeamTimer = Math.max(0, this.sacrificeBeamTimer - dt);

      // Update floor shockwave & 3D VFX rings
      if (this.floorPulse[3] > 0.005) {
        this.floorPulse[1] += dt * 7.5;
        this.floorPulse[3] = Math.max(0, this.floorPulse[3] - dt * 1.4);
      }
      for (let i = this.vfxRings.length - 1; i >= 0; i--) {
        this.vfxRings[i].age += dt;
        if (this.vfxRings[i].age >= this.vfxRings[i].dur) this.vfxRings.splice(i, 1);
      }

      const w = this.canvas.width;
      const h = this.canvas.height;
      const aspect = w / Math.max(1, h);
      const effDist = aspect < 1.0 ? this.dist * Math.min(2.25, 1.38 / Math.max(0.45, aspect)) : this.dist;
      const sx = (Math.random() - 0.5) * this.shake;
      const sy = (Math.random() - 0.5) * this.shake;
      const camPos = [
        Math.sin(this.yaw) * Math.cos(this.pitch) * effDist + sx,
        Math.sin(this.pitch) * effDist + 1.15 + sy,
        Math.cos(this.yaw) * Math.cos(this.pitch) * effDist
      ];

      const proj = mat4Perspective(mat4Create(), 0.76, w / h, 0.2, 80.0);
      const view = mat4LookAt(mat4Create(), camPos, this.camTarget, [0, 1, 0]);
      const vp = mat4Mul(mat4Create(), proj, view);

      const lightDir = [0.52, 0.78, 0.35];
      const lightView = mat4LookAt(mat4Create(), [lightDir[0] * 18, lightDir[1] * 18, lightDir[2] * 18], [0, 0.5, 0], [0, 1, 0]);
      const lightProj = mat4Ortho(mat4Create(), -9.5, 9.5, -9.5, 9.5, 2.0, 36.0);
      const lightVP = mat4Mul(mat4Create(), lightProj, lightView);

      const items = this.buildDrawList();

      const rect = this.canvas.getBoundingClientRect();
      const projectPt = (pt, out) => {
        if (!pt) { out.visible = false; return; }
        const cx = vp[0] * pt[0] + vp[4] * pt[1] + vp[8] * pt[2] + vp[12];
        const cy = vp[1] * pt[0] + vp[5] * pt[1] + vp[9] * pt[2] + vp[13];
        const cw = vp[3] * pt[0] + vp[7] * pt[1] + vp[11] * pt[2] + vp[15];
        if (cw > 0.1) {
          out.x = (cx / cw * 0.5 + 0.5) * rect.width;
          out.y = (0.5 - cy / cw * 0.5) * rect.height;
          out.visible = true;
        } else {
          out.visible = false;
        }
      };
      projectPt(this.playerHeadPos, this.playerScreen);
      for (let i = 0; i < 9; i++) {
        projectPt(this.workerHeadPos[i], this.workerScreens[i]);
        const [px, , pz] = this.padPositions[i];
        const lv = this.tierLevels[i] || 0;
        const hOff = i === 0 ? 1.85 : (lv > 0 ? 2.1 : 0.72);
        projectPt([px, hOff, pz], this.padScreens[i]);
      }
      projectPt([0, 2.85, 0], this.coreScreen);
      projectPt([this.coolingPos[0], 1.95, this.coolingPos[2]], this.coolingScreen);

      // Project drone position to 2D canvas coordinates for clickable 3D catch
      if (this.droneActive) {
        projectPt(this.dronePos, this.droneScreen);
      } else {
        this.droneScreen.visible = false;
      }

      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.CULL_FACE);
      gl.cullFace(gl.BACK);

      /* PASS 1: Directional Shadow Map (Medium & High) */
      if (this.quality !== "low" && this.shadowFBO) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadowFBO.fbo);
        gl.viewport(0, 0, this.shadowFBO.size, this.shadowFBO.size);
        gl.clear(gl.DEPTH_BUFFER_BIT);
        gl.useProgram(this.progShadow);
        gl.uniformMatrix4fv(this.uShadow.uLightVP, false, lightVP);
        for (let i = 0; i < items.length; i++) {
          if (items[i].matType === 1 || items[i].matType === 2) continue;
          gl.uniformMatrix4fv(this.uShadow.uModel, false, items[i].model);
          gl.bindVertexArray(items[i].mesh.vao);
          gl.drawElements(gl.TRIANGLES, items[i].mesh.count, gl.UNSIGNED_SHORT, 0);
        }
      }

      /* PASS 2: Planar Reflection Pass (High quality) */
      if (this.quality === "high" && this.reflFBO) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.reflFBO.fbo);
        gl.viewport(0, 0, this.reflFBO.w, this.reflFBO.h);
        gl.clearColor(0.03, 0.05, 0.08, 1.0);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.frontFace(gl.CW);
        this.drawPBRList(items, vp, lightVP, camPos, lightDir, true, this.reflFBO.w, this.reflFBO.h);
        gl.frontFace(gl.CCW);
      }

      /* PASS 3: Main HDR PBR Scene Pass */
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.sceneFBO.fbo);
      gl.viewport(0, 0, w, h);
      gl.clearColor(0.032, 0.052, 0.085, 1.0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      this.drawPBRList(items, vp, lightVP, camPos, lightDir, false, w, h);

      /* PASS 3B: LoL-style 3D Shockwave VFX Rings (alpha blended with dark backing) */
      if (this.vfxRings.length > 0) {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.depthMask(false);
        gl.useProgram(this.progPBR);
        gl.uniformMatrix4fv(this.uPBR.uVP, false, vp);
        gl.uniform1f(this.uPBR.uMirror, 0.0);
        gl.uniform1i(this.uPBR.uMatType, 5);
        gl.bindVertexArray(this.meshes.disc.vao);
        for (let i = 0; i < this.vfxRings.length; i++) {
          const r = this.vfxRings[i];
          const p = r.age / r.dur;
          // Short anticipation -> fast burst -> clean fade
          const eased = 1.0 - Math.pow(1.0 - p, 3.0);
          const rad = 0.25 + eased * r.maxR;
          const alpha = p < 0.15 ? (p / 0.15) : (1.0 - (p - 0.15) / 0.85);
          gl.uniformMatrix4fv(this.uPBR.uModel, false, mat4TRS([r.x, 0.06 + p * 0.12, r.z], [0, 0, 0], [rad, 1, rad]));
          gl.uniform3fv(this.uPBR.uEmissive, r.color);
          gl.uniform1f(this.uPBR.uRoughness, Math.max(0, alpha));
          gl.drawElements(gl.TRIANGLES, this.meshes.disc.count, gl.UNSIGNED_SHORT, 0);
        }
        gl.depthMask(true);
        gl.disable(gl.BLEND);
      }

      /* PASS 3C: Volumetric Light Shafts + 3D Dust Motes (Medium & High) */
      if (this.quality !== "low") {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
        gl.depthMask(false);
        gl.disable(gl.CULL_FACE);

        gl.useProgram(this.progVol);
        gl.uniformMatrix4fv(this.uVol.uVP, false, vp);
        gl.uniform3fv(this.uVol.uCamPos, camPos);
        gl.uniform1f(this.uVol.uTime, this.time);
        const shaftCol = this.overclock ? [1.0, 0.72, 0.22] : [0.22, 0.82, 1.0];
        gl.uniform3fv(this.uVol.uColor, shaftCol);
        gl.uniform1f(this.uVol.uIntensity, this.quality === "high" ? 0.16 : 0.11);
        gl.uniformMatrix4fv(this.uVol.uModel, false, mat4TRS([0, 3.8, 0], [0, this.time * 0.1, 0], [1.15, 1.0, 1.15]));
        gl.bindVertexArray(this.meshes.volCone.vao);
        gl.drawElements(gl.TRIANGLES, this.meshes.volCone.count, gl.UNSIGNED_SHORT, 0);

        // Downward golden volumetric spotlight beam sweeping below the Investor Drone
        if (this.droneActive) {
          const dp = this.dronePos;
          gl.uniform3f(this.uVol.uColor, 1.0, 0.78, 0.22);
          gl.uniform1f(this.uVol.uIntensity, 0.26);
          gl.uniformMatrix4fv(this.uVol.uModel, false, mat4TRS([dp[0], dp[1] * 0.5, dp[2]], [0, -this.time * 0.6, 0], [0.58, dp[1] / 7.5, 0.58]));
          gl.drawElements(gl.TRIANGLES, this.meshes.volCone.count, gl.UNSIGNED_SHORT, 0);
        }

        // Dust motes / floating data sparks
        gl.useProgram(this.progPart);
        gl.uniformMatrix4fv(this.uPart.uVP, false, vp);
        gl.uniform1f(this.uPart.uTime, this.time);
        gl.uniform1f(this.uPart.uScale, this.quality === "high" ? 1.15 : 0.85);
        gl.bindVertexArray(this.partVAO);
        gl.drawArrays(gl.POINTS, 0, this.quality === "high" ? this.particleCount : Math.floor(this.particleCount * 0.55));

        gl.enable(gl.CULL_FACE);
        gl.depthMask(true);
        gl.disable(gl.BLEND);
      }

      /* PASS 4: Multi-Pass HDR Emissive Bloom (Medium = 1 pass, High = 2 passes) */
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.CULL_FACE);
      gl.bindVertexArray(this.emptyVAO);

      if (this.quality !== "low") {
        // Bright pass
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.bloomA.fbo);
        gl.viewport(0, 0, this.bloomA.w, this.bloomA.h);
        gl.useProgram(this.progBright);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, this.sceneFBO.tex);
        gl.uniform1i(this.uBright.uTex, 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);

        const passes = this.quality === "high" ? 2 : 1;
        gl.useProgram(this.progBlur);
        for (let p = 0; p < passes; p++) {
          // Horizontal blur
          gl.bindFramebuffer(gl.FRAMEBUFFER, this.bloomB.fbo);
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, this.bloomA.tex);
          gl.uniform1i(this.uBlur.uTex, 0);
          gl.uniform2f(this.uBlur.uDir, 1.4, 0.0);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
          // Vertical blur
          gl.bindFramebuffer(gl.FRAMEBUFFER, this.bloomA.fbo);
          gl.bindTexture(gl.TEXTURE_2D, this.bloomB.tex);
          gl.uniform2f(this.uBlur.uDir, 0.0, 1.4);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
        }
      }

      /* PASS 5: Final ACES Filmic Tone Mapping + Bloom Composite to Screen */
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, w, h);
      gl.useProgram(this.progPost);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.sceneFBO.tex);
      gl.uniform1i(this.uPost.uScene, 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, this.bloomA.tex);
      gl.uniform1i(this.uPost.uBloom, 1);
      gl.uniform1f(this.uPost.uBloomStrength, this.quality === "high" ? 0.62 : (this.quality === "medium" ? 0.42 : 0.0));
      gl.uniform1f(this.uPost.uExposure, this.overclock ? 1.18 : 1.06);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      gl.bindVertexArray(null);
    }
  }

  global.Engine3D = Engine3D;
})(window);
