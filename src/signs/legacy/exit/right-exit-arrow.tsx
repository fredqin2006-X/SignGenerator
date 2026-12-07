import {
  GbArrow, U,
} from '@/signs/gb/kit'

export function RightExitArrow({
  x, y, scale = 1.45,
}: { x: number; y: number; scale?: number }) {
  return <ExitDirectionArrow direction="right" x={x} y={y} scale={scale} />
}

export function ExitDirectionArrow({
  direction, x, y, scale = 1.45,
}: {
  direction: 'front' | 'left' | 'right'
  x: number
  y: number
  scale?: number
}) {
  // E.209：斜箭头外接正方形。旧接口沿用视框中心及约 50 单位的基准尺寸。
  const box = 50 * scale / U
  const shaft = 0.6
  if (direction === 'front') {
    return <GbArrow x={x / U} y={y / U - 0.64 * box} a={box} shaft={0.28} />
  }
  const tipX = x / U + (direction === 'left' ? -box / 2 : box / 2)
  // 45° 旋转后，箭尖到杆尾外角的水平、竖直距离均为外接框边长。
  const a = box * Math.SQRT2 / (1 + shaft + 0.14)
  return <GbArrow
    x={tipX} y={y / U - box / 2} a={a} shaft={shaft}
    direction={direction === 'left' ? 'up-left' : 'up-right'}
  />
}
