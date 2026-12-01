import * as THREE from 'three'

/**
 * Tia nước tưới rau. Toàn bộ quỹ đạo (vận tốc ban đầu + trọng lực) được
 * tính trong vertex shader từ một hạt giống ngẫu nhiên cố định, nên mỗi
 * lần tưới chỉ cần đổi 3 uniform — CPU không chạy vòng lặp hạt nào.
 */

export const SPRAY_COUNT = 900
const LIFETIME = 1.15
const EMIT_WINDOW = 0.5

const VERT = /* glsl */ `
uniform float uTime;
uniform float uBurstTime;
uniform vec3 uOrigin;
uniform vec3 uTarget;
uniform float uScale;

attribute vec3 aSeed;

varying float vAlpha;
varying float vShade;

void main() {
  float born = aSeed.x * ${EMIT_WINDOW.toFixed(2)};
  float age = ( uTime - uBurstTime ) - born;
  float life = ${LIFETIME.toFixed(2)};

  if ( uBurstTime < 0.0 || age < 0.0 || age > life ) {
    // Đẩy hạt chưa sinh hoặc đã tắt ra ngoài khung nhìn thay vì vẽ nó.
    gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 );
    gl_PointSize = 0.0;
    vAlpha = 0.0;
    vShade = 0.0;
    return;
  }

  vec3 flat = uTarget - uOrigin;
  float dist = length( flat.xz );
  vec3 dir = normalize( vec3( flat.x, 0.0, flat.z ) + vec3( 0.0001 ) );

  // Toả hình quạt quanh hướng tưới, giống nước rơi khỏi gáo.
  float fan = ( aSeed.y - 0.5 ) * 0.85;
  vec3 side = normalize( cross( vec3( 0.0, 1.0, 0.0 ), dir ) );
  vec3 launch = normalize( dir + side * fan );

  // Tốc độ chọn sao cho chùm hạt rơi quanh đúng điểm người dùng bấm.
  float g = 9.4;
  float rise = 0.62 + aSeed.z * 0.5;
  float speed = ( dist / max( life * 0.74, 0.1 ) ) * ( 0.78 + aSeed.z * 0.42 );

  vec3 vel = launch * speed + vec3( 0.0, rise * 3.1, 0.0 );
  vec3 pos = uOrigin + vel * age - vec3( 0.0, 0.5 * g * age * age, 0.0 );

  // Đọng lại trên mặt luống chứ không xuyên qua đất.
  float floorY = uTarget.y;
  pos.y = max( pos.y, floorY );

  float t = age / life;
  vAlpha = ( 1.0 - t * t ) * 0.82;
  vShade = clamp( 0.35 + aSeed.z * 0.65, 0.0, 1.0 );

  vec4 mv = viewMatrix * vec4( pos, 1.0 );
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uScale * ( 1.0 - t * 0.45 ) * ( 300.0 / max( -mv.z, 0.6 ) );
}
`

const FRAG = /* glsl */ `
uniform vec3 uColor;
varying float vAlpha;
varying float vShade;

void main() {
  // Cắt hạt vuông thành giọt tròn, mép mềm.
  vec2 c = gl_PointCoord - 0.5;
  float r = dot( c, c );
  if ( r > 0.25 ) discard;

  float soft = smoothstep( 0.25, 0.04, r );
  vec3 col = mix( uColor * 0.72, vec3( 1.0 ), vShade * 0.6 );
  gl_FragColor = vec4( col, vAlpha * soft );
}
`

export interface SprayMaterial extends THREE.ShaderMaterial {
  uniforms: {
    uTime: { value: number }
    uBurstTime: { value: number }
    uOrigin: { value: THREE.Vector3 }
    uTarget: { value: THREE.Vector3 }
    uColor: { value: THREE.Color }
    uScale: { value: number }
    [key: string]: { value: unknown }
  }
}

export function createSprayGeometry(): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry()
  const seeds = new Float32Array(SPRAY_COUNT * 3)
  for (let i = 0; i < SPRAY_COUNT; i++) {
    seeds[i * 3 + 0] = Math.random()
    seeds[i * 3 + 1] = Math.random()
    seeds[i * 3 + 2] = Math.random()
  }
  // position bắt buộc phải có với Points, nhưng shader không dùng tới.
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SPRAY_COUNT * 3), 3))
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 3))
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 200)
  return geo
}

export function createSprayMaterial(): SprayMaterial {
  const mat = new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
    uniforms: {
      uTime: { value: 0 },
      uBurstTime: { value: -1 },
      uOrigin: { value: new THREE.Vector3() },
      uTarget: { value: new THREE.Vector3() },
      uColor: { value: new THREE.Color('#cfe8f2') },
      // Giọt nước thật chỉ vài milimét thì ở khoảng cách này còn chưa đầy
      // một pixel. Lấy cỡ của một chùm giọt để tia nước nhìn thấy được.
      uScale: { value: 0.26 },
    },
  })
  return mat as SprayMaterial
}

export const SPRAY_LIFETIME = LIFETIME + EMIT_WINDOW
