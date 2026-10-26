import React, { useCallback, useEffect, useRef, useState } from 'react';
import Arrow from './ui/Arrow';

function ViewerIcon({ name }) {
  const paths = {
    close: 'M5 5l14 14M19 5 5 19',
    play: 'M8 5l11 7-11 7z',
    pause: 'M8 5v14M16 5v14',
    fullscreen: 'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
    thumbnails: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
    zoom: 'M16 16l5 5M7 10h6m-3-3v6',
    unzoom: 'M16 16l5 5M7 10h6',
  };
  return <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    {(name === 'zoom' || name === 'unzoom') && <circle cx="10" cy="10" r="7" />}
    <path d={paths[name]} />
  </svg>;
}

export default function ProjectCarousel({ screenshots, title }) {
  const [active, setActive] = useState(0);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [thumbnails, setThumbnails] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);
  const [viewerMessage, setViewerMessage] = useState('');
  const touchStart = useRef(null);
  const dialogRef = useRef(null);
  const closeButton = useRef(null);
  const trigger = useRef(null);
  const activeThumbnail = useRef(null);
  const stageRef = useRef(null);
  const zoomOrigin = useRef({ x: .5, y: .5 });
  const pan = useRef(null);
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });
  const screenshot = screenshots[active];
  const cover = screenshots[0];
  const fitScale = Math.min(1, stageSize.width / screenshot.width, stageSize.height / screenshot.height);
  const imageWidth = screenshot.width * fitScale * (zoomed ? 2 : 1);
  const imageHeight = screenshot.height * fitScale * (zoomed ? 2 : 1);
  const changeSlide = useCallback(direction => {
    setZoomed(false);
    setActive(index => (index + direction + screenshots.length) % screenshots.length);
  }, [screenshots.length]);

  function selectSlide(index) {
    setActive(index);
    setZoomed(false);
    setPlaying(false);
  }
  function openViewer(event) {
    trigger.current = event.currentTarget;
    setActive(0);
    setViewerMessage('');
    setViewerOpen(true);
  }
  function closeViewer() {
    setViewerOpen(false);
    setZoomed(false);
    setPlaying(false);
    setFullscreen(false);
  }
  function toggleZoom(event) {
    if (event?.currentTarget.classList.contains('viewer-image-button') && pan.current?.moved) { pan.current = null; return; }
    pan.current = null;
    const image = stageRef.current?.querySelector('img');
    const rect = image?.getBoundingClientRect();
    zoomOrigin.current = event?.currentTarget.classList.contains('viewer-image-button') && event.detail && rect
      ? { x: Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)), y: Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height)) }
      : { x: .5, y: .5 };
    setZoomed(value => !value);
    setPlaying(false);
  }

  useEffect(() => {
    if (!viewerOpen) return;
    const stage = stageRef.current;
    function measure() {
      const style = getComputedStyle(stage);
      setStageSize({ width: stage.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight), height: stage.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom) });
    }
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    measure();
    return () => observer.disconnect();
  }, [viewerOpen, thumbnails]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!viewerOpen || !stage) return;
    const frame = requestAnimationFrame(() => {
      const image = stage.querySelector('img');
      const bounds = image.getBoundingClientRect();
      const viewport = stage.getBoundingClientRect();
      stage.scrollTo({ left: zoomed ? stage.scrollLeft + bounds.left - viewport.left + imageWidth * zoomOrigin.current.x - stage.clientWidth / 2 : 0, top: zoomed ? stage.scrollTop + bounds.top - viewport.top + imageHeight * zoomOrigin.current.y - stage.clientHeight / 2 : 0, behavior: 'instant' });
    });
    return () => cancelAnimationFrame(frame);
  }, [viewerOpen, zoomed, active, imageWidth, imageHeight]);

  function startPan(event) {
    if (!zoomed || event.button !== 0) return;
    const stage = stageRef.current;
    pan.current = { x: event.clientX, y: event.clientY, left: stage.scrollLeft, top: stage.scrollTop, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function movePan(event) {
    if (!pan.current || !event.buttons) return;
    const dx = event.clientX - pan.current.x;
    const dy = event.clientY - pan.current.y;
    if (Math.abs(dx) + Math.abs(dy) > 5) pan.current.moved = true;
    stageRef.current.scrollLeft = pan.current.left - dx;
    stageRef.current.scrollTop = pan.current.top - dy;
  }
  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement === dialogRef.current) await document.exitFullscreen();
      else await dialogRef.current.requestFullscreen();
      setViewerMessage('');
    } catch {
      setViewerMessage('Full screen is unavailable in this browser. You can still use the gallery.');
    }
  }

  useEffect(() => {
    if (!viewerOpen) return;
    const dialog = dialogRef.current;
    const savedOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    if (!dialog.open) dialog.showModal();
    closeButton.current?.focus();
    function onFullscreenChange() { setFullscreen(document.fullscreenElement === dialog); }
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      if (document.fullscreenElement === dialog) document.exitFullscreen().catch(() => {});
      if (dialog.open) dialog.close();
      document.body.style.overflow = savedOverflow;
      trigger.current?.focus({ preventScroll: true });
    };
  }, [viewerOpen]);

  useEffect(() => {
    if (!viewerOpen || !playing) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') changeSlide(1);
    }, 4000);
    return () => window.clearInterval(timer);
  }, [viewerOpen, playing, changeSlide]);

  useEffect(() => {
    if (viewerOpen && thumbnails) activeThumbnail.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [active, viewerOpen, thumbnails]);

  function handleKeyDown(event) {
    if (!viewerOpen) return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    event.stopPropagation();
    if (event.key === 'Home') selectSlide(0);
    else if (event.key === 'End') selectSlide(screenshots.length - 1);
    else changeSlide(event.key === 'ArrowRight' ? 1 : -1);
  }

  function handleTouchStart(event) {
    const point = event.touches.length === 1 ? event.touches[0] : null;
    touchStart.current = point ? { x: point.clientX, y: point.clientY } : null;
  }

  function handleTouchEnd(event) {
    const start = touchStart.current;
    const point = event.changedTouches[0];
    touchStart.current = null;
    if (!start || !point) return;
    const x = start.x - point.clientX;
    const y = start.y - point.clientY;
    if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y) * 1.5) {
      event.stopPropagation();
      changeSlide(x > 0 ? 1 : -1);
    }
  }

  function dots() {
    return <div className="carousel-dots" role="group" aria-label="Choose screenshot">
      {screenshots.map((slide, index) => <button
        key={slide.src}
        type="button"
        className={`carousel-dot${active === index ? ' active' : ''}`}
        onClick={() => selectSlide(index)}
        aria-label={`Show ${slide.label} (${index + 1} of ${screenshots.length})`}
        aria-pressed={active === index}
      ><span aria-hidden="true" /></button>)}
    </div>;
  }

  return <div
    className="project-carousel"
    role="group"
    aria-label={`${title} screenshot preview`}
    onKeyDown={handleKeyDown}
  >
    <div
      className="carousel-stage"
    >
      <img
        src={cover.src}
        alt={`${title} — ${cover.label}`}
        width={cover.width}
        height={cover.height}
        loading="lazy"
        draggable="false"
      />
      <button className="carousel-open" type="button" onClick={openViewer} aria-label={`View ${title} screenshots`} aria-haspopup="dialog">
        <span>View screenshots <Arrow diagonal /></span>
      </button>
    </div>
    <dialog
      ref={dialogRef}
      className={`screenshot-dialog${thumbnails ? '' : ' without-thumbnails'}`}
      role="dialog"
      aria-modal="true"
      aria-label={`${title} screenshot gallery`}
      onCancel={event => { event.preventDefault(); closeViewer(); }}
      onClose={() => { if (viewerOpen) closeViewer(); }}
    >
      <div className="viewer-toolbar">
        <span className="viewer-count" role="status" aria-live={playing ? 'off' : 'polite'}>{active + 1} / {screenshots.length}</span>
        <span className="viewer-title">{title}</span>
        <div className="viewer-tools">
          <button type="button" onClick={toggleZoom} aria-label={zoomed ? 'Fit screenshot to screen' : 'Zoom in'} aria-pressed={zoomed} title={zoomed ? 'Fit to screen' : 'Zoom in'}><ViewerIcon name={zoomed ? 'unzoom' : 'zoom'} /></button>
          <button type="button" onClick={() => setPlaying(value => !value)} aria-label={playing ? 'Pause slideshow' : 'Play slideshow'} aria-pressed={playing} title={playing ? 'Pause slideshow' : 'Play slideshow'}><ViewerIcon name={playing ? 'pause' : 'play'} /></button>
          <button type="button" onClick={toggleFullscreen} aria-label={fullscreen ? 'Exit full screen' : 'Enter full screen'} aria-pressed={fullscreen} title="Full screen"><ViewerIcon name="fullscreen" /></button>
          <button type="button" onClick={() => setThumbnails(value => !value)} aria-label={thumbnails ? 'Hide thumbnails' : 'Show thumbnails'} aria-pressed={thumbnails} title="Thumbnails"><ViewerIcon name="thumbnails" /></button>
          <button ref={closeButton} type="button" onClick={closeViewer} aria-label="Close screenshot gallery" title="Close (Escape)"><ViewerIcon name="close" /></button>
        </div>
      </div>
      <div className="viewer-body">
        <button className="viewer-arrow previous" type="button" onClick={() => changeSlide(-1)} aria-label="Previous screenshot"><Arrow /></button>
        <div
          ref={stageRef}
          className={`viewer-stage${zoomed ? ' is-zoomed' : ''}`}
          onClick={event => { if (event.target === event.currentTarget) closeViewer(); }}
          onTouchStart={zoomed ? undefined : handleTouchStart}
          onTouchEnd={zoomed ? undefined : handleTouchEnd}
          onTouchCancel={() => { touchStart.current = null; }}
        >
          <button className="viewer-image-button" style={{ width: imageWidth || undefined, height: imageHeight || undefined }} type="button" onClick={toggleZoom} onPointerDown={startPan} onPointerMove={movePan} onPointerCancel={() => { pan.current = null; }} aria-label={zoomed ? 'Fit screenshot to screen' : `Zoom in on ${screenshot.label}`}>
            <img key={screenshot.src} src={screenshot.src} alt={`${title} — ${screenshot.label}`} width={screenshot.width} height={screenshot.height} draggable="false" />
          </button>
        </div>
        <button className="viewer-arrow next" type="button" onClick={() => changeSlide(1)} aria-label="Next screenshot"><Arrow /></button>
      </div>
      <div className="viewer-footer">
        {thumbnails && <div className="viewer-thumbnails" role="group" aria-label="Screenshot thumbnails">
          {screenshots.map((slide, index) => <button ref={active === index ? activeThumbnail : null} key={slide.src} type="button" onClick={() => selectSlide(index)} aria-label={`View ${slide.label}`} aria-pressed={active === index}>
            <img src={slide.src} alt="" width="112" height="64" loading="lazy" draggable="false" />
          </button>)}
        </div>}
        {dots()}
        <p className="viewer-caption">{screenshot.label}</p>
        {viewerMessage && <p className="viewer-message" role="status">{viewerMessage}</p>}
      </div>
    </dialog>
  </div>;
}
