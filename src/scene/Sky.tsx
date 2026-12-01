import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { PRESETS, lerpAtmo, mixNum, type AtmoState } from './atmosphere'
import { useVillage, type Quality } from '../store'

const SKY_VERT = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = normalize( position );
  gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}
`

const SKY_FRAG = /* glsl */ `
uniform vec3 uZenith;
uniform vec3 uHorizon;
uniform vec3 uSunColor;
uniform vec3 uSunDir;
uniform float uTime;
varying vec3 vDir;

float hash( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }

float noise( vec2 p ) {
  vec2 i = floor( p ), f = fract( p );
  f = f * f * ( 3.0 - 2.0 * f );
  return mix(
    mix( hash( i ), hash( i + vec2( 1.0, 0.0 ) ), f.x ),
    mix( hash( i + vec2( 0.0, 1.0 ) ), hash( i + vec2( 1.0, 1.0 ) ), f.x ), f.y );
}

float clouds( vec2 p ) {
  float v = 0.0, a = 0.55;
  for ( int i = 0; i < 4; i++ ) { v += a * noise( p ); p *= 2.07; a *= 0.5; }
  return v;
}

void main() {
  vec3 d = normalize( vDir );
  float up = clamp( d.y, 0.0, 1.0 );

  // Dải trời: chân trời sáng, đỉnh trời đậm hơn
  vec3 col = mix( uHorizon, uZenith, pow( up, 0.62 ) );

  // Quầng sáng quanh mặt trời
  float sun = max( dot( d, normalize( uSunDir ) ), 0.0 );
  col += uSunColor * pow( sun, 7.0 ) * 0.42;
  col += uSunColor * pow( sun, 900.0 ) * 6.0;

  // Mây tầng thấp trôi chậm, chỉ hiện ở nửa trên vòm trời
  if ( d.y > 0.015 ) {
    vec2 uv = d.xz / ( d.y + 0.22 ) * 0.9 + vec2( uTime * 0.0045, uTime * 0.002 );
    float c = smoothstep( 0.52, 0.86, clouds( uv ) ) * smoothstep( 0.015, 0.3, d.y );
    vec3 cloudCol = mix( uHorizon, vec3( 1.0 ), 0.55 ) + uSunColor * pow( sun, 3.0 ) * 0.3;
    col = mix( col, cloudCol, c * 0.72 );
  }

  gl_FragColor = vec4( col, 1.0 );
}
`

interface SkyProps {
  atmo: AtmoState
  quality: Quality
}

export function Sky({ atmo, quality }: SkyProps) {
  const timeOfDay = useVillage((s) => s.timeOfDay)
  const sun = useRef<THREE.DirectionalLight>(null)
  const hemi = useRef<THREE.HemisphereLight>(null)
  const amb = useRef<THREE.AmbientLight>(null)
  const blend = useRef(0)
  const { scene, gl } = useThree()

  const skyMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SKY_VERT,
        fragmentShader: SKY_FRAG,
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: {
          uZenith: { value: PRESETS.morning.skyZenith.clone() },
          uHorizon: { value: PRESETS.morning.skyHorizon.clone() },
          uSunColor: { value: PRESETS.morning.sunColor.clone() },
          uSunDir: { value: PRESETS.morning.sunDir.clone() },
          uTime: { value: 0 },
        },
      }),
    [],
  )

  const fog = useMemo(() => new THREE.Fog('#d2e0e2', 34, 190), [])

  useEffect(() => {
    scene.fog = fog
    gl.toneMapping = THREE.ACESFilmicToneMapping
    return () => {
      scene.fog = null
      skyMat.dispose()
    }
  }, [scene, gl, fog, skyMat])

  useFrame((_, delta) => {
    const target = timeOfDay === 'sunset' ? 1 : 0
    // Nội suy có giới hạn tốc độ, nên chuyển cảnh luôn mượt dù frame rate thay đổi
    const k = 1 - Math.pow(0.0007, Math.min(delta, 0.1))
    blend.current += (target - blend.current) * k
    const t = blend.current

    lerpAtmo(t, atmo)

    if (sun.current) {
      sun.current.position.copy(atmo.sunDir).multiplyScalar(90)
      sun.current.color.copy(atmo.sunColor)
      sun.current.intensity = mixNum('sunIntensity', t)
    }
    if (hemi.current) {
      hemi.current.color.lerpColors(PRESETS.morning.hemiSky, PRESETS.sunset.hemiSky, t)
      hemi.current.groundColor.lerpColors(
        PRESETS.morning.hemiGround,
        PRESETS.sunset.hemiGround,
        t,
      )
      hemi.current.intensity = mixNum('hemiIntensity', t)
    }
    if (amb.current) {
      amb.current.color.copy(atmo.skyHorizon)
      amb.current.intensity = mixNum('ambient', t)
    }

    fog.color.lerpColors(PRESETS.morning.fogColor, PRESETS.sunset.fogColor, t)
    fog.near = mixNum('fogNear', t)
    fog.far = mixNum('fogFar', t)
    gl.toneMappingExposure = mixNum('exposure', t)

    const u = skyMat.uniforms
    ;(u.uZenith.value as THREE.Color).lerpColors(
      PRESETS.morning.skyZenith,
      PRESETS.sunset.skyZenith,
      t,
    )
    ;(u.uHorizon.value as THREE.Color).copy(atmo.skyHorizon)
    ;(u.uSunColor.value as THREE.Color).copy(atmo.sunColor)
    ;(u.uSunDir.value as THREE.Vector3).copy(atmo.sunDir)
    u.uTime.value += delta
  })

  const shadowSize = quality === 'high' ? 2048 : 1024

  return (
    <group>
      <mesh material={skyMat} frustumCulled={false} renderOrder={-1}>
        <sphereGeometry args={[420, 32, 16]} />
      </mesh>

      <directionalLight
        ref={sun}
        castShadow
        position={[80, 22, 24]}
        intensity={2.5}
        shadow-mapSize-width={shadowSize}
        shadow-mapSize-height={shadowSize}
        shadow-bias={-0.0006}
        shadow-normalBias={0.03}
        shadow-camera-near={1}
        shadow-camera-far={220}
        shadow-camera-left={-52}
        shadow-camera-right={52}
        shadow-camera-top={52}
        shadow-camera-bottom={-52}
      />
      <hemisphereLight ref={hemi} intensity={0.62} />
      <ambientLight ref={amb} intensity={0.26} />
    </group>
  )
}
