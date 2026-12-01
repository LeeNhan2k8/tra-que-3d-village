import * as THREE from 'three'

/**
 * Uniform dùng chung cho toàn bộ cây rau. Chỉ một object duy nhất được
 * cập nhật mỗi frame, nên hàng nghìn bụi rau lay động mà CPU gần như
 * không làm gì: toàn bộ chuyển vị tính trong vertex shader.
 */
export interface WindUniforms {
  uTime: { value: number }
  uWind: { value: number }
  /** Tâm vạt nước vừa tưới (world space). */
  uWetCenter: { value: THREE.Vector3 }
  /** Thời điểm tưới; -1 nghĩa là chưa tưới lần nào. */
  uWetTime: { value: number }
  uWetRadius: { value: number }
}

export function createWindUniforms(): WindUniforms {
  return {
    uTime: { value: 0 },
    uWind: { value: 0.055 },
    uWetCenter: { value: new THREE.Vector3(0, 0, 0) },
    uWetTime: { value: -1 },
    uWetRadius: { value: 3.4 },
  }
}

const VERTEX_DECL = /* glsl */ `
uniform float uTime;
uniform float uWind;
varying vec3 vPlantOrigin;
`

const VERTEX_BODY = /* glsl */ `
  vec3 transformed = vec3( position );

  #ifdef USE_INSTANCING
    vec3 plantOrigin = vec3( instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2] );
  #else
    vec3 plantOrigin = vec3( 0.0 );
  #endif
  vPlantOrigin = plantOrigin;

  // Càng lên cao càng lay mạnh; gốc cây đứng yên.
  float hNorm = clamp( position.y / PLANT_HEIGHT, 0.0, 1.0 );
  float stiff = pow( hNorm, 1.7 );

  // Lệch pha theo vị trí bụi rau để cả luống không đập cùng nhịp.
  float phase = plantOrigin.x * 0.42 + plantOrigin.z * 0.31;

  // Cơn gió chậm chạy thành đợt qua ruộng.
  float gust = sin( uTime * 0.33 + plantOrigin.x * 0.045 + plantOrigin.z * 0.038 ) * 0.5 + 0.5;

  float sway = sin( uTime * 1.9 + phase ) * 0.62 + sin( uTime * 3.3 + phase * 1.7 ) * 0.38;
  float amp = uWind * ( 0.35 + 0.65 * gust ) * stiff;

  transformed.x += sway * amp;
  transformed.z += cos( uTime * 1.45 + phase * 0.8 ) * amp * 0.55;
  // Nghiêng thì ngọn hạ xuống một chút, giữ cho cây không bị dài ra.
  transformed.y -= abs( sway ) * amp * 0.18;
`

const FRAGMENT_DECL = /* glsl */ `
uniform float uTime;
uniform vec3 uWetCenter;
uniform float uWetTime;
uniform float uWetRadius;
varying vec3 vPlantOrigin;
`

const FRAGMENT_BODY = /* glsl */ `
  #include <roughnessmap_fragment>

  // Lá ướt sau khi tưới: bóng hơn, màu sẫm hơn, rồi khô dần trong ~7 giây.
  if ( uWetTime > 0.0 ) {
    float d = distance( vPlantOrigin.xz, uWetCenter.xz );
    float ring = smoothstep( uWetRadius, uWetRadius * 0.25, d );
    float dry = 1.0 - clamp( ( uTime - uWetTime ) / 7.0, 0.0, 1.0 );
    float wet = ring * dry;
    roughnessFactor = mix( roughnessFactor, 0.1, wet * 0.92 );
    diffuseColor.rgb *= mix( 1.0, 0.76, wet );
  }
`

/**
 * Gắn chuyển động gió vào một MeshStandardMaterial sẵn có bằng
 * onBeforeCompile — giữ được toàn bộ hệ chiếu sáng PBR của three.js
 * mà không phải viết lại shader từ đầu.
 */
export function applyWindSway(
  material: THREE.MeshStandardMaterial,
  uniforms: WindUniforms,
  plantHeight: number,
  cacheKey: string,
): void {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uniforms.uTime
    shader.uniforms.uWind = uniforms.uWind
    shader.uniforms.uWetCenter = uniforms.uWetCenter
    shader.uniforms.uWetTime = uniforms.uWetTime
    shader.uniforms.uWetRadius = uniforms.uWetRadius

    shader.vertexShader = shader.vertexShader
      .replace(
        'void main() {',
        `${VERTEX_DECL}\n#define PLANT_HEIGHT ${plantHeight.toFixed(4)}\nvoid main() {`,
      )
      .replace('#include <begin_vertex>', VERTEX_BODY)

    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', `${FRAGMENT_DECL}\nvoid main() {`)
      .replace('#include <roughnessmap_fragment>', FRAGMENT_BODY)
  }

  // Không có khoá riêng thì three.js sẽ tái dùng program của vật liệu
  // standard thường và phần tiêm shader bị bỏ qua.
  material.customProgramCacheKey = () => `wind-sway-${cacheKey}`
  material.needsUpdate = true
}
