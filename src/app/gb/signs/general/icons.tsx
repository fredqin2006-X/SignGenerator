import {
  useSignColors,
} from '../../../generators/sign-colors'
import {
  Rect, U,
} from '../../kit'

// E.169 b)：轨道交通符号占 1h 方框，内部采用简化的列车正面与轨道。
export function RailIcon({
  x, y,
}: { x: number; y: number }) {
  const {
    plate,
  } = useSignColors()
  return <g transform={`translate(${x * U} ${y * U})`} aria-label="轨道交通">
    <Rect x={0} y={0} width={1} height={1} radius={0.1} />
    <g fill="none" stroke={plate} strokeWidth="4" strokeLinecap="round">
      <path d="M18 80V49a32 32 0 0 1 64 0v31M24 80V49a26 26 0 0 1 52 0v31" />
      <rect x="32" y="30" width="36" height="41" rx="8" />
      <path d="M34 51h32M40 71l-8 13m28-13 8 13m-30-6h24" />
    </g>
    <path d="M39 59h5v5h-5zm17 0h5v5h-5z" fill={plate} />
  </g>
}

interface TunnelIconProps {
  x: number
  y: number
  width: number
  height: number
  curve: 'left' | 'straight' | 'right'
}

// E.189 a)～f)：隧道拱圈固定，共用一幅后退视角，左弯图为右弯镜像。
export function TunnelIcon({
  x, y, width, height, curve,
}: TunnelIconProps) {
  const {
    border,
  } = useSignColors()
  return <g transform={`translate(${x * U} ${y * U}) scale(${width} ${height})`}>
    <g fill={border} aria-label="隧道">
      <path d="M2 100C2 45 23 1 50 1s48 44 48 99h-8c0-50-17-91-40-91S10 50 10 100z" />
      {curve === 'straight' ? <g>
        <path d="M40 63c0-31 20-31 20 0Q75 78 89 100h-7Q72 80 59 63H41Q28 80 18 100h-7Q25 78 40 63z" />
        <path d="M49.4 65h1.2l.2 4h-1.6zm-.5 9h2.2l.2 5h-2.6zm-.4 10h3l.3 6h-3.6zm-.5 11h4l.3 5h-4.6z" />
      </g> : <g transform={curve === 'left' ? 'translate(100 0) scale(-1 1)' : undefined}>
        <path d="M54 63c2-30 20-30 20 0q3 23 16 37h-7q-9-14-10-37H55Q35 73 20 100h-8Q30 74 54 63z" />
        <path d="M65 65h2l-2 4h-2zm-5 9h2.5l-2.2 5h-3zm-6 11h3.5l-2.5 5h-4zm-5.5 10H53l-2 5h-5z" />
      </g>}
    </g>
  </g>
}
