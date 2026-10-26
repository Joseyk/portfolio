import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

export default function useRouteScroll(paths, enabled) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [leavingDirection, setLeavingDirection] = useState(0);
  const wheel = useRef({ total: 0, direction: 0, lastTime: 0, blocked: false });

  useLayoutEffect(() => {
    setLeavingDirection(0);
  }, [pathname, enabled]);

  useEffect(() => {
    if (!enabled) return;
    const index = paths.indexOf(pathname);
    if (index < 0) return;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const current = wheel.current;
    current.total = 0;
    let frame = 0;
    let previousFrame = 0;
    let target = window.scrollY;
    let routeTimer;
    let transitioning = false;
    let touch;

    const maxScroll = () => Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const clamp = value => Math.max(0, Math.min(value, maxScroll()));
    const atEdge = direction => direction > 0 ? window.scrollY >= maxScroll() - 2 : window.scrollY <= 2;
    const nextPath = direction => paths[index + direction];
    const editable = targetElement => targetElement instanceof Element && targetElement.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="dialog"], [role="slider"], [role="combobox"], [role="listbox"]');

    function nestedScroll(targetElement, direction) {
      let element = targetElement instanceof Element ? targetElement : null;
      while (element && element !== document.body && element !== document.documentElement) {
        if (/(auto|scroll)/.test(getComputedStyle(element).overflowY) && element.scrollHeight > element.clientHeight + 2) {
          if (direction > 0 ? element.scrollTop + element.clientHeight < element.scrollHeight - 2 : element.scrollTop > 2) return true;
        }
        element = element.parentElement;
      }
      return false;
    }

    function stopScrolling() {
      cancelAnimationFrame(frame);
      frame = 0;
      previousFrame = 0;
      target = window.scrollY;
    }
    function tick(time) {
      target = clamp(target);
      const distance = target - window.scrollY;
      if (Math.abs(distance) < 0.75) {
        window.scrollTo({ top: target, behavior: 'instant' });
        frame = 0;
        previousFrame = 0;
        return;
      }
      const elapsed = previousFrame ? Math.min(40, time - previousFrame) : 16;
      previousFrame = time;
      const progress = 1 - Math.exp(-elapsed / 75);
      const step = Math.sign(distance) * Math.min(Math.abs(distance), Math.max(1, Math.abs(distance * progress)));
      window.scrollTo({ top: window.scrollY + step, behavior: 'instant' });
      frame = requestAnimationFrame(tick);
    }
    function scrollToTarget(value) {
      target = clamp(value);
      if (motion.matches) {
        stopScrolling();
        window.scrollTo({ top: clamp(value), behavior: 'instant' });
        target = window.scrollY;
      } else if (!frame) {
        previousFrame = 0;
        frame = requestAnimationFrame(tick);
      }
    }
    function scrollBy(distance) {
      if (frame && distance * (target - window.scrollY) < 0) stopScrolling();
      scrollToTarget((frame ? target : window.scrollY) + distance);
    }
    function move(direction, input) {
      const path = nextPath(direction);
      if (!path || transitioning) return;
      stopScrolling();
      transitioning = true;
      current.total = 0;
      current.blocked = input === 'wheel';
      setLeavingDirection(direction);
      routeTimer = window.setTimeout(() => {
        navigate(path, { state: { scrollTo: direction < 0 ? 'bottom' : 'top', direction } });
      }, motion.matches ? 0 : 170);
    }

    function onWheel(event) {
      if (event.defaultPrevented || !event.cancelable || event.ctrlKey || event.metaKey || Math.abs(event.deltaX) > Math.abs(event.deltaY) || !event.deltaY || editable(event.target)) return;
      const direction = Math.sign(event.deltaY);
      if (nestedScroll(event.target, direction)) return;
      const now = performance.now();
      const quiet = now - current.lastTime > 160;
      const reversed = direction !== current.direction;
      current.lastTime = now;
      event.preventDefault();
      if (transitioning) return;
      // Ignore only the tail of the gesture that caused a page change.
      // A new gesture or a reversal is immediately responsive, with no cooldown.
      if (current.blocked && !quiet && !reversed) return;
      current.blocked = false;
      if (quiet || reversed) current.total = 0;
      current.direction = direction;
      const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;
      const distance = Math.max(-window.innerHeight, Math.min(event.deltaY * scale, window.innerHeight));
      if (atEdge(direction) && (!frame || Math.abs(target - window.scrollY) < 2) && nextPath(direction)) {
        current.total += Math.abs(distance);
        if (current.total >= 40) move(direction, 'wheel');
      } else {
        current.total = 0;
        scrollBy(distance);
      }
    }

    function onKeyDown(event) {
      if (event.defaultPrevented || event.isComposing || editable(event.target)) return;
      if (event.ctrlKey || event.metaKey || event.altKey) {
        if (event.key === 'Home' || event.key === 'End') stopScrolling();
        return;
      }
      const space = event.key === ' ' || event.key === 'Spacebar';
      if (space && event.target instanceof Element && event.target.closest('a, button, [role="button"], [role="checkbox"]')) return;
      const direction = event.key === 'ArrowDown' || event.key === 'PageDown' || (space && !event.shiftKey) ? 1
        : event.key === 'ArrowUp' || event.key === 'PageUp' || (space && event.shiftKey) ? -1 : 0;
      if (!direction && event.key !== 'Home' && event.key !== 'End') return;
      if (direction && nestedScroll(event.target, direction)) return;
      event.preventDefault();
      if (transitioning) return;
      current.blocked = false;
      if (event.key === 'Home' || event.key === 'End') {
        scrollToTarget(event.key === 'Home' ? 0 : maxScroll());
      } else if (atEdge(direction) && (!frame || Math.abs(target - window.scrollY) < 2) && nextPath(direction)) {
        // Holding a key scrolls the page, but never skips several routes.
        if (!event.repeat) move(direction, 'keyboard');
      } else {
        scrollBy(direction * (event.key.startsWith('Arrow') ? 90 : Math.max(200, window.innerHeight * 0.82)));
      }
    }

    function onTouchStart(event) {
      stopScrolling();
      touch = null;
      if (event.touches.length !== 1 || editable(event.target)) return;
      const point = event.touches[0];
      touch = { x: point.clientX, y: point.clientY, target: event.target, top: atEdge(-1), bottom: atEdge(1) };
    }
    function swipe(point) {
      if (!touch) return null;
      const distance = touch.y - point.clientY;
      const direction = Math.sign(distance);
      if (Math.abs(distance) < 12 || Math.abs(distance) < Math.abs(touch.x - point.clientX) * 1.3) return null;
      if (!(direction > 0 ? touch.bottom : touch.top) || !atEdge(direction) || !nextPath(direction) || nestedScroll(touch.target, direction)) return null;
      return { direction, distance: Math.abs(distance) };
    }
    function onTouchMove(event) {
      if (event.touches.length === 1 && swipe(event.touches[0])) event.preventDefault();
    }
    function onTouchEnd(event) {
      const movement = event.changedTouches.length === 1 && swipe(event.changedTouches[0]);
      if (movement && movement.distance >= 70) move(movement.direction, 'touch');
      touch = null;
    }
    function onMotionChange() {
      if (motion.matches) stopScrolling();
    }
    const cancelTouch = () => { touch = null; };
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', stopScrolling, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('touchcancel', cancelTouch, { passive: true });
    motion.addEventListener('change', onMotionChange);
    return () => {
      stopScrolling();
      clearTimeout(routeTimer);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', stopScrolling);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', cancelTouch);
      motion.removeEventListener('change', onMotionChange);
    };
  }, [pathname, navigate, paths, enabled]);

  return leavingDirection;
}
