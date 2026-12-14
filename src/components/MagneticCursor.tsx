import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';
import { useIslandController } from '@/hooks/useIslandController';
import { useReducedMotionPref } from '@/hooks/useReducedMotion';

export const MagneticCursor: React.FC = () => {
  const { magnetTarget } = useIslandController();
  const { reducedMotion } = useReducedMotionPref();
  const [finePointer, setFinePointer] = useState(false);
  const [visible, setVisible] = useState(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  const smoothX = useSpring(mouseX, { stiffness: 420, damping: 32, mass: 0.35 });
  const smoothY = useSpring(mouseY, { stiffness: 420, damping: 32, mass: 0.35 });

  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine)');
    setFinePointer(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setFinePointer(e.matches);
    mq.addEventListener('change', onChange);

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      if (!visible) setVisible(true);
      if (magnetTarget) {
        mouseX.set(magnetTarget.x);
        mouseY.set(magnetTarget.y);
      } else {
        mouseX.set(e.clientX);
        mouseY.set(e.clientY);
      }
    };

    const onLeave = () => setVisible(false);

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      mq.removeEventListener('change', onChange);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [magnetTarget, mouseX, mouseY, visible]);

  if (!finePointer || reducedMotion || !visible) return null;

  const isLocked = Boolean(magnetTarget);
  const targetW = magnetTarget ? magnetTarget.width + 12 : 26;
  const targetH = magnetTarget ? magnetTarget.height + 10 : 26;

  return (
    <motion.div
      aria-hidden="true"
      style={{
        x: smoothX,
        y: smoothY,
        translateX: '-50%',
        translateY: '-50%',
      }}
      animate={{
        width: targetW,
        height: targetH,
        borderRadius: 9999,
        borderColor: isLocked ? 'rgba(255, 107, 139, 0.72)' : 'rgba(251, 191, 36, 0.42)',
        backgroundColor: isLocked ? 'rgba(255, 107, 139, 0.06)' : 'rgba(255, 107, 139, 0)',
      }}
      transition={{
        type: 'spring',
        stiffness: 380,
        damping: 28,
        mass: 0.5,
      }}
      className="pointer-events-none fixed top-0 left-0 z-[70] border mix-blend-screen"
    />
  );
};
