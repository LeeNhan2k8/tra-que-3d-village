import * as THREE from 'three'

/**
 * Mặt nước đầm Trà Quế. Sóng, pháp tuyến, fresnel và vệt nắng đều tính
 * trong shader; CPU chỉ đẩy uTime và hướng/màu nắng theo thời điểm trong ngày.
 * Bật fog của three.js để mặt nước hoà đúng vào sương sớm hoặc nắng chiều.
 */

const VERT = /* glsl */ `
uniform float uTime;
varying vec3 vWorld;
varying vec3 vNormalW;
varying float vFoam;

#include <fog_pars_vertex>

// Bốn con sóng chạy chéo nhau, biên độ nhỏ như mặt đầm nước lợ.
const vec4 W0 = vec4( 1.0, 0.25, 0.085, 0.62 );
const vec4 W1 = vec4( -0.42, 0.9, 0.062, 0.47 );
const vec4 W2 = vec4( 0.72, -0.64, 0.145, 0.34 );
const vec4 W3 = vec4( 0.16, 1.0, 0.31, 0.22 );

void addWave( in vec4 w, in vec2 p, in float t, inout float h, inout vec2 slope ) {
  vec2 dir = normalize( w.xy );
  float k = w.z;
  float amp = w.w;
  float ph = dot( dir, p ) * k + t * ( 0.9 + k * 7.0 );
  h += sin( ph ) * amp;
  slope += dir * cos( ph ) * amp * k;
}

void main() {
  vec3 pos = position;
  vec2 p = ( modelMatrix * vec4( position, 1.0 ) ).xz;

  float h = 0.0;
  vec2 slope = vec2( 0.0 );
  addWave( W0, p, uTime, h, slope );
  addWave( W1, p, uTime, h, slope );
  addWave( W2, p, uTime, h, slope );
  addWave( W3, p, uTime, h, slope );

  pos.y += h;
  vFoam = h;

  vec4 world = modelMatrix * vec4( pos, 1.0 );
  vWorld = world.xyz;
  vNormalW = normalize( vec3( -slope.x, 1.0, -slope.y ) );

  vec4 mvPosition = viewMatrix * world;
  gl_Position = projectionMatrix * mvPosition;

  #include <fog_vertex>
}
`

const FRAG = /* glsl */ `
uniform vec3 uShallow;
uniform vec3 uDeep;
uniform vec3 uSkyColor;
uniform vec3 uSunColor;
uniform vec3 uSunDir;
uniform float uTime;
uniform float uShoreZ;
uniform float uOpacity;

varying vec3 vWorld;
varying vec3 vNormalW;
varying float vFoam;

#include <fog_pars_fragment>

float hash( vec2 p ) {
  return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 );
}

void main() {
  vec3 N = normalize( vNormalW );
  vec3 V = normalize( cameraPosition - vWorld );

  // Càng xa bờ càng sâu, nước chuyển từ xanh lục nhạt sang xanh thẫm.
  float depth = smoothstep( uShoreZ, uShoreZ - 22.0, vWorld.z );
  vec3 body = mix( uShallow, uDeep, depth );

  // Fresnel: nhìn ngang thì thấy trời, nhìn thẳng xuống thì thấy nước.
  float fres = pow( 1.0 - clamp( dot( N, V ), 0.0, 1.0 ), 3.4 );
  vec3 col = mix( body, uSkyColor, fres * 0.72 );

  // Vệt nắng trải trên mặt nước.
  vec3 L = normalize( uSunDir );
  vec3 H = normalize( L + V );
  float spec = pow( max( dot( N, H ), 0.0 ), 180.0 );
  float glint = pow( max( dot( N, H ), 0.0 ), 26.0 ) * 0.14;
  col += uSunColor * ( spec * 1.5 + glint );

  // Lăn tăn nhỏ bắt sáng, làm mặt nước không bị phẳng lặng như nhựa.
  vec2 cell = floor( vWorld.xz * 5.5 + vec2( uTime * 0.6, uTime * 0.35 ) );
  float sparkle = step( 0.985, hash( cell ) ) * max( 0.0, dot( N, H ) );
  col += uSunColor * sparkle * 0.5;

  // Bọt trắng mép bờ, nơi sóng vỗ vào đất.
  float shore = 1.0 - smoothstep( 0.0, 6.5, uShoreZ - vWorld.z );
  float foam = clamp( shore * ( 0.45 + vFoam * 2.4 ), 0.0, 1.0 );
  col = mix( col, vec3( 0.86, 0.88, 0.82 ), foam * 0.4 );

  gl_FragColor = vec4( col, uOpacity );

  #include <fog_fragment>
}
`

export interface WaterMaterial extends THREE.ShaderMaterial {
  uniforms: {
    uTime: { value: number }
    uShallow: { value: THREE.Color }
    uDeep: { value: THREE.Color }
    uSkyColor: { value: THREE.Color }
    uSunColor: { value: THREE.Color }
    uSunDir: { value: THREE.Vector3 }
    uShoreZ: { value: number }
    uOpacity: { value: number }
    [key: string]: { value: unknown }
  }
}

export function createWaterMaterial(shoreZ: number): WaterMaterial {
  const mat = new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    fog: true,
    transparent: true,
    depthWrite: false,
    uniforms: THREE.UniformsUtils.merge([
      THREE.UniformsLib.fog,
      {
        uTime: { value: 0 },
        uShallow: { value: new THREE.Color('#5f9b8e') },
        uDeep: { value: new THREE.Color('#1f4a47') },
        uSkyColor: { value: new THREE.Color('#bcd8e6') },
        uSunColor: { value: new THREE.Color('#ffd9a0') },
        uSunDir: { value: new THREE.Vector3(0.4, 0.5, 0.6) },
        uShoreZ: { value: shoreZ },
        uOpacity: { value: 0.93 },
      },
    ]),
  })
  return mat as WaterMaterial
}
