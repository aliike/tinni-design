'use client';

/**
 * 3D yönlendirme gizmo — drei GizmoHelper + GizmoViewcube kullanır.
 * Orijinal: satır 1972 (custom küp, kamera senkronize).
 * R3F'de drei built-in GizmoHelper bunu üstlenir.
 */
import { GizmoHelper, GizmoViewcube } from '@react-three/drei';

export function ViewGizmo() {
  return (
    <GizmoHelper alignment="bottom-right" margin={[60, 60]}>
      <GizmoViewcube
        color="#e8e8e8"
        strokeColor="#888"
        textColor="#333"
        hoverColor="#2196f3"
        opacity={0.85}
      />
    </GizmoHelper>
  );
}
