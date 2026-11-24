import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

/** 시점을 움직이는 키 (자판 위치라서 한글 입력 상태여도 된다) */
const KEYS: Record<string, [number, number]> = {
  KeyW: [0, 1], // 앞으로 (보는 방향)
  KeyS: [0, -1], // 뒤로
  KeyA: [-1, 0], // 왼쪽
  KeyD: [1, 0], // 오른쪽
}

/**
 * 평소 3D 화면에서 W A S D로 시점을 앞·뒤·옆으로 옮긴다.
 * 바닥과 나란히 움직이고(위아래로는 안 움직임), 멀리서 볼수록 빠르게, Shift를 누르면 2.5배 빠르게.
 * 카메라와 카메라가 바라보는 점(회전 중심)을 함께 옮겨서, 드래그로 돌리거나 휠로 확대하는 것과 자연스럽게 이어진다.
 */
export default function KeyPan() {
  const camera = useThree((s) => s.camera)
  const controls = useThree((s) => s.controls) as unknown as { target: THREE.Vector3; update: () => void } | null
  const held = useRef(new Set<string>())
  const fast = useRef(false)
  const forward = useMemo(() => new THREE.Vector3(), [])
  const right = useMemo(() => new THREE.Vector3(), [])
  const step = useMemo(() => new THREE.Vector3(), [])

  useEffect(() => {
    const typing = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null
      return !!el && (['INPUT', 'SELECT', 'TEXTAREA'].includes(el.tagName) || el.isContentEditable)
    }
    const down = (e: KeyboardEvent) => {
      fast.current = e.shiftKey
      // 글자 입력 중이거나 Ctrl·⌘·Alt와 함께 누른 것(Ctrl+A 등)은 시점 이동이 아니다
      if (typing(e) || e.ctrlKey || e.metaKey || e.altKey || !(e.code in KEYS)) return
      held.current.add(e.code)
    }
    const up = (e: KeyboardEvent) => {
      fast.current = e.shiftKey
      held.current.delete(e.code)
    }
    const clear = () => held.current.clear() // 다른 창으로 가면 누른 키를 잊는다
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', clear)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', clear)
    }
  }, [])

  useFrame((_, delta) => {
    if (held.current.size === 0 || !controls) return
    let mx = 0
    let mz = 0
    for (const code of held.current) {
      mx += KEYS[code][0]
      mz += KEYS[code][1]
    }
    if (mx === 0 && mz === 0) return
    // 보는 방향을 바닥에 눕힌 것 = 앞, 그 오른쪽 = 오른쪽
    camera.getWorldDirection(forward)
    forward.y = 0
    if (forward.lengthSq() < 1e-4) forward.set(0, 1, 0).applyQuaternion(camera.quaternion).setY(0) // 바로 위에서 볼 때는 화면 위쪽
    if (forward.lengthSq() < 1e-6) forward.set(0, 0, -1)
    forward.normalize()
    right.set(-forward.z, 0, forward.x)
    // 멀리서 볼수록 빠르게 (초당 0.6~6m, 보통 거리에서 약 2.5m), Shift면 2.5배
    const dist = camera.position.distanceTo(controls.target)
    const speed = Math.min(6, Math.max(0.6, dist * 0.25)) * (fast.current ? 2.5 : 1)
    step
      .copy(forward)
      .multiplyScalar(mz)
      .addScaledVector(right, mx)
      .normalize()
      .multiplyScalar(speed * Math.min(delta, 0.1))
    camera.position.add(step)
    controls.target.add(step)
    controls.update()
  })

  return null
}
