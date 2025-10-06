import { useEffect, useMemo, useRef, useState } from 'react'

type Props = {
	imageSrc: string
	onCancel: () => void
	onConfirm: (blob: Blob, dataUrl: string) => void
}

export default function AvatarCropper({ imageSrc, onCancel, onConfirm }: Props) {
  const containerSize = 256
	const imgRef = useRef<HTMLImageElement | null>(null)
	const [imgNatural, setImgNatural] = useState<{ w: number; h: number } | null>(null)
	const [scale, setScale] = useState<number>(1)
	const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 })
	const dragRef = useRef<{ x: number; y: number; startX: number; startY: number } | null>(null)

  useEffect(() => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => setImgNatural({ w: img.naturalWidth, h: img.naturalHeight })
    img.src = imageSrc
  }, [imageSrc])

  // When natural size is known, initialize scale to cover the square and center image
  useEffect(() => {
    if (!imgNatural) return
    const initialScale = Math.max(containerSize / imgNatural.w, containerSize / imgNatural.h)
    setScale(initialScale)
    const dispW = imgNatural.w * initialScale
    const dispH = imgNatural.h * initialScale
    setOffset({ x: (containerSize - dispW) / 2, y: (containerSize - dispH) / 2 })
  }, [imgNatural])

	const displaySize = useMemo(() => {
		if (!imgNatural) return { w: 0, h: 0 }
		return { w: imgNatural.w * scale, h: imgNatural.h * scale }
	}, [imgNatural, scale])

  function handlePointerDown(e: React.PointerEvent) {
		(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
		dragRef.current = { x: offset.x, y: offset.y, startX: e.clientX, startY: e.clientY }
	}

  function handlePointerMove(e: React.PointerEvent) {
		if (!dragRef.current) return
		const dx = e.clientX - dragRef.current.startX
		const dy = e.clientY - dragRef.current.startY
    const nextX = dragRef.current.x + dx
    const nextY = dragRef.current.y + dy
    // Clamp so image covers the square crop area
    const minX = Math.min(0, containerSize - displaySize.w)
    const minY = Math.min(0, containerSize - displaySize.h)
    const clampedX = Math.max(minX, Math.min(0, nextX))
    const clampedY = Math.max(minY, Math.min(0, nextY))
    setOffset({ x: clampedX, y: clampedY })
	}

	function handlePointerUp(e: React.PointerEvent) {
		try { (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId) } catch {}
		dragRef.current = null
	}

  async function handleConfirm() {
		if (!imgRef.current || !imgNatural) return
		const img = imgRef.current
		const scaleRatioX = imgNatural.w / displaySize.w
		const scaleRatioY = imgNatural.h / displaySize.h
    // Because offset is clamped such that the image covers the square,
    // srcX/srcY are guaranteed in-bounds
    const srcX = Math.max(0, (-offset.x) * scaleRatioX)
    const srcY = Math.max(0, (-offset.y) * scaleRatioY)
    const srcW = Math.min(imgNatural.w - srcX, containerSize * scaleRatioX)
    const srcH = Math.min(imgNatural.h - srcY, containerSize * scaleRatioY)
    // Keep original pixel dimensions of the selected region (no resizing)
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(srcW)
    canvas.height = Math.round(srcH)
		const ctx = canvas.getContext('2d')!
		ctx.clearRect(0, 0, canvas.width, canvas.height)
		ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(img, srcX, srcY, srcW, srcH, 0, 0, canvas.width, canvas.height)
		canvas.toBlob((blob) => {
			if (!blob) return
			const reader = new FileReader()
			reader.onload = () => onConfirm(blob, String(reader.result || ''))
			reader.readAsDataURL(blob)
		}, 'image/png')
	}

	return (
		<div className="fixed inset-0 z-50 flex items-center justify-center bg-base-300/50 p-4">
			<div className="card bg-base-100 shadow w-full max-w-lg">
				<div className="card-body gap-4">
					<h3 className="card-title">Adjust your photo</h3>
					<div className="mx-auto" style={{ width: containerSize, height: containerSize }}>
						<div
							className="relative w-full h-full overflow-hidden rounded-box bg-base-200"
							onPointerDown={handlePointerDown}
							onPointerMove={handlePointerMove}
							onPointerUp={handlePointerUp}
						>
            <img
              crossOrigin="anonymous"
								ref={imgRef}
								src={imageSrc}
								alt="to crop"
								style={{
									position: 'absolute',
									left: offset.x,
									top: offset.y,
									width: displaySize.w,
									height: displaySize.h,
          maxWidth: 'none',
          maxHeight: 'none',
									userSelect: 'none',
									pointerEvents: 'none',
								}}
							/>
							{/* square overlay border */}
							<div className="absolute inset-0 border-2 border-base-content/40 pointer-events-none rounded-box" />
						</div>
					</div>
					<div className="flex items-center gap-3">
						<span className="text-xs opacity-70">Zoom</span>
						<input type="range" min={0.5} max={4} step={0.01} value={scale} onChange={(e) => setScale(parseFloat(e.target.value))} className="range range-sm flex-1" />
					</div>
					<div className="flex justify-end gap-2">
						<button className="btn" onClick={onCancel}>Cancel</button>
						<button className="btn btn-primary" onClick={handleConfirm}>Use photo</button>
					</div>
				</div>
			</div>
		</div>
	)
}


